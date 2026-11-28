import { NextRequest, NextResponse } from 'next/server';
import { getLogs, addLog, clearLogs } from '@/lib/logs-store';
import { inspectRequestSecurity, logSecurityEvent } from '@/lib/security-logger';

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

  const logs = getLogs();
  return NextResponse.json({
    total: logs.length,
    logs
  });
}

export async function POST(req: NextRequest) {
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
  clearLogs();
  logSecurityEvent(req, {
    eventType: 'access',
    userName: 'Operator',
    department: 'Audit',
    subject: '[AUDIT] Riwayat log dibersihkan melalui /api/logs',
    sender: '/api/logs',
    threatLevel: 'suspicious',
    threatScore: 40,
    path: '/api/logs',
    reason: 'Penghapusan log audit dilakukan'
  });
  return NextResponse.json({ success: true, message: 'Semua log berhasil dibersihkan.' });
}
