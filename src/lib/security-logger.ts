import { NextRequest } from 'next/server';
import crypto from 'crypto';
import { addLog } from '@/lib/logs-store';
import { ThreatLevel } from '@/types/email';
import { LogEventType, ScanLogEntry } from '@/types/log';

const ipRequestWindow = new Map<string, { count: number; resetAt: number }>();

const HIGH_RISK_SCANNER_UA = /\b(sqlmap|nikto|nuclei|nmap|gobuster|dirbuster|wfuzz|ffuf|masscan|zgrab|burp|acunetix|nessus)\b/i;
const SCRIPTED_CLIENT_UA = /\b(curl|wget|python-requests|python-urllib|go-http-client|httpie|postmanruntime)\b/i;

const DANGEROUS_PROBE_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'Path Traversal (../)', regex: /(\.\.[/\\]|%2e%2e[%2f\\])/i },
  { label: 'Sensitive File Probe (.env/.git/wp-admin)', regex: /(\/\.env|\/\.git|wp-admin|wp-login|phpmyadmin|\/etc\/passwd|xmlrpc\.php)/i },
  { label: 'SQL Injection Attempt', regex: /(union\s+select|'\s*or\s+1\s*=\s*1|sleep\(\d+\)|benchmark\()/i },
  { label: 'XSS Payload Attempt', regex: /(<script[\s>]|onerror\s*=|onload\s*=|javascript:)/i },
  { label: 'Command Injection Attempt', regex: /(;\s*(rm|cat|wget|curl|sh|bash)\b|\|\s*(sh|bash)\b)/i }
];

export function extractClientContext(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for');
  const ip =
    (forwarded ? forwarded.split(',')[0].trim() : '') ||
    req.headers.get('x-real-ip') ||
    '127.0.0.1';

  const country = req.headers.get('x-vercel-ip-country');
  const city = req.headers.get('x-vercel-ip-city');
  const location = country ? `${city || 'Unknown'}, ${country}` : 'Localhost / Direct';
  const userAgent = req.headers.get('user-agent') || 'Unknown';

  return { ip, location, userAgent };
}

function checkRateLimit(ip: string): { exceeded: boolean; count: number } {
  const now = Date.now();
  const entry = ipRequestWindow.get(ip);

  if (!entry || now > entry.resetAt) {
    ipRequestWindow.set(ip, { count: 1, resetAt: now + 60_000 });
    return { exceeded: false, count: 1 };
  }

  entry.count += 1;
  return { exceeded: entry.count > 30, count: entry.count };
}

export interface SecurityInspection {
  isThreat: boolean;
  threatLevel: ThreatLevel;
  threatScore: number;
  reasons: string[];
}

/**
 * Inspects request headers, URL, and optional non-email metadata for scanner/intrusion signals.
 */
export function inspectRequestSecurity(req: NextRequest, extraText = ''): SecurityInspection {
  const { ip, userAgent } = extractClientContext(req);
  const target = `${req.nextUrl.pathname}${req.nextUrl.search} ${extraText}`;
  const reasons: string[] = [];
  let threatScore = 0;

  if (HIGH_RISK_SCANNER_UA.test(userAgent)) {
    reasons.push(`Scanner/Exploit User-Agent terdeteksi: ${userAgent.slice(0, 80)}`);
    threatScore = Math.max(threatScore, 95);
  } else if (SCRIPTED_CLIENT_UA.test(userAgent)) {
    reasons.push(`Akses CLI/Script otomatis terdeteksi: ${userAgent.slice(0, 80)}`);
    threatScore = Math.max(threatScore, 55);
  }

  for (const rule of DANGEROUS_PROBE_PATTERNS) {
    if (rule.regex.test(target)) {
      reasons.push(`Indikasi serangan ${rule.label}`);
      threatScore = Math.max(threatScore, 90);
    }
  }

  const rate = checkRateLimit(ip);
  if (rate.exceeded) {
    reasons.push(`Rate limit burst (${rate.count} req/menit dari IP ${ip})`);
    threatScore = Math.max(threatScore, 80);
  }

  const threatLevel: ThreatLevel =
    threatScore >= 75 ? 'dangerous' : threatScore >= 40 ? 'suspicious' : 'safe';

  return {
    isThreat: reasons.length > 0,
    threatLevel,
    threatScore,
    reasons
  };
}

export function logSecurityEvent(
  req: NextRequest,
  params: {
    eventType: LogEventType;
    userName?: string;
    department?: string;
    subject: string;
    sender?: string;
    threatLevel: ThreatLevel;
    threatScore: number;
    path?: string;
    reason?: string;
    analyzedWith?: string;
  }
): ScanLogEntry {
  const { ip, location, userAgent } = extractClientContext(req);

  const entry = addLog({
    eventType: params.eventType,
    userName: params.userName || 'Pengunjung',
    department: params.department || 'Eksternal / Web',
    emailSubject: params.subject,
    sender: params.sender || params.path || req.nextUrl.pathname,
    threatLevel: params.threatLevel,
    threatScore: params.threatScore,
    ip,
    location,
    userAgent,
    analyzedWith: params.analyzedWith || 'DetectorLantra Security Guard',
    path: params.path || req.nextUrl.pathname,
    reason: params.reason
  });

  // Emit structured log for Vercel Runtime Logs (persistent across serverless cold starts)
  const logPayload = JSON.stringify({
    tag: 'DETECTORLANTRA_SECURITY',
    eventType: params.eventType,
    threatLevel: params.threatLevel,
    threatScore: params.threatScore,
    ip,
    location,
    path: params.path || req.nextUrl.pathname,
    userName: params.userName || 'Pengunjung',
    reason: params.reason || params.subject,
    userAgent: userAgent.slice(0, 120)
  });

  if (params.threatLevel === 'dangerous' || params.threatLevel === 'suspicious') {
    console.warn(logPayload);
  } else {
    console.info(logPayload);
  }

  return entry;
}

export type AdminAuthResult =
  | { authorized: true }
  | { authorized: false; reason: 'not_configured' | 'missing' | 'invalid' };

/**
 * Verifies admin authorization for sensitive audit endpoints using ADMIN_AUDIT_PIN.
 */
export function verifyAdminAccess(req: NextRequest): AdminAuthResult {
  const configuredPin = (process.env.ADMIN_AUDIT_PIN || '').trim();
  if (!configuredPin) {
    return { authorized: false, reason: 'not_configured' };
  }

  const headerPin = req.headers.get('x-admin-pin')?.trim() || '';
  const authHeader = req.headers.get('authorization')?.trim() || '';
  const bearerPin = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const providedPin = headerPin || bearerPin;

  if (!providedPin) {
    return { authorized: false, reason: 'missing' };
  }

  const expectedBuf = Buffer.from(configuredPin, 'utf8');
  const providedBuf = Buffer.from(providedPin, 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return { authorized: false, reason: 'invalid' };
  }

  if (!crypto.timingSafeEqual(expectedBuf, providedBuf)) {
    return { authorized: false, reason: 'invalid' };
  }

  return { authorized: true };
}

