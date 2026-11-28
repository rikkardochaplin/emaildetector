import { NextRequest, NextResponse } from 'next/server';
import { getLogs, addLog, clearLogs } from '@/lib/logs-store';
import {
  inspectRequestSecurity,
  logSecurityEvent,
  verifyAdminAccess
} from '@/lib/security-logger';

function handleUnauthorized(req: NextRequest, method: string, reason: 'not_configured' | 'missing' | 'invalid') {
  if (reason === 'invalid' || method !== 'GET') {
    logSecurityEvent(req, {
      eventType: 'intrusion',
      userName: 'Unauthorized Client',
      department: 'Eksternal',
      subject: `[INTRUSI] Percobaan ${method} /api/logs (${reason})`,
      sender: '/api/logs',
      threatLevel: reason === 'invalid' ? 'dangerous' : 'suspicious',
      threatScore: reason === 'invalid' ? 85 : 55,
      path: '/api/logs',
      reason: `Akses ditolak ke ${method} /api/logs (${reason})`,
      analyzedWith: 'DetectorLantra Admin Guard'
    });
  }

  if (reason === 'not_configured') {
    return NextResponse.json(
      {
        error: 'ADMIN_AUDIT_PIN belum dikonfigurasi di server.',
        code: 'ADMIN_PIN_NOT_CONFIGURED'
      },
      { status: 403 }
    );
  }

  return NextResponse.json(
    {
      error: reason === 'invalid' ? 'Admin PIN salah.' : 'Admin PIN diperlukan.',
      code: reason === 'invalid' ? 'INVALID_ADMIN_PIN' : 'ADMIN_PIN_REQUIRED'
    },
    { status: 401 }
  );
}

export async function GET(req: NextRequest) {
  const inspection = inspectRequestSecurity(req);
  if (inspection.isThreat) {
    logSecurityEvent(req, {
      eventType: 'intrusion',
      userName: 'API Client',
      department: 'Eksternal',
      subject: '[INTRUSI] Akses mencurigakan ke /api/logs',
      sender: '/api/logs',
      threatLevel: inspection.threatLevel,
      threatScore: inspection.threatScore,
      path: '/api/logs',
      reason: inspection.reasons.join(' | ')
    });
  }

  const auth = verifyAdminAccess(req);
  if (!auth.authorized) {
    return handleUnauthorized(req, 'GET', auth.reason);
  }

  const logs = getLogs();
  return NextResponse.json({
    total: logs.length,
    logs
  });
}

export async function POST(req: NextRequest) {
  const auth = verifyAdminAccess(req);
  if (!auth.authorized) {
    return handleUnauthorized(req, 'POST', auth.reason);
  }

  try {
    const body = await req.json();
    const newEntry = addLog({
      eventType: body.eventType || 'scan',
      userName: body.userName || 'Pengguna Anonim',
      department: body.department || 'Umum',
      emailSubject: body.emailSubject || 'Tanpa Subjek',
      sender: body.sender || 'Unknown',
      threatLevel: body.threatLevel || 'safe',
      threatScore: body.threatScore || 0,
      ip: body.ip || req.headers.get('x-forwarded-for') || '127.0.0.1',
      location: body.location || (req.headers.get('x-vercel-ip-country') ? `${req.headers.get('x-vercel-ip-city') || 'Unknown'}, ${req.headers.get('x-vercel-ip-country')}` : 'Localhost'),
      userAgent: body.userAgent || req.headers.get('user-agent') || 'Unknown',
      analyzedWith: body.analyzedWith || 'Smart Heuristic Engine'
    });

    return NextResponse.json({ success: true, log: newEntry });
  } catch (error) {
    console.error('Failed to add log:', error);
    return NextResponse.json({ error: 'Gagal mencatat log' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = verifyAdminAccess(req);
  if (!auth.authorized) {
    return handleUnauthorized(req, 'DELETE', auth.reason);
  }

  clearLogs();
  logSecurityEvent(req, {
    eventType: 'access',
    userName: 'Admin Operator',
    department: 'Audit',
    subject: '[AUDIT] Riwayat log dibersihkan oleh admin terautentikasi',
    sender: '/api/logs',
    threatLevel: 'suspicious',
    threatScore: 40,
    path: '/api/logs',
    reason: 'Penghapusan log audit dilakukan oleh admin valid'
  });
  return NextResponse.json({ success: true, message: 'Semua log berhasil dibersihkan.' });
}
