import { NextRequest, NextResponse } from 'next/server';
import { getLogs, addLog, clearLogs } from '@/lib/logs-store';

export async function GET() {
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

export async function DELETE() {
  clearLogs();
  return NextResponse.json({ success: true, message: 'Semua log berhasil dibersihkan.' });
}
