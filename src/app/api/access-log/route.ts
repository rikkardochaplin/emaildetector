import { NextRequest, NextResponse } from 'next/server';
import { inspectRequestSecurity, logSecurityEvent } from '@/lib/security-logger';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawPath = typeof body.path === 'string' ? body.path.slice(0, 200) : '/';
    const userName = typeof body.userName === 'string' && body.userName.trim() ? body.userName.trim().slice(0, 80) : 'Pengunjung Web';
    const department = typeof body.department === 'string' && body.department.trim() ? body.department.trim().slice(0, 80) : 'Akses Web';
    const isProbe = body.type === 'probe';

    const inspection = inspectRequestSecurity(req, `${rawPath} ${userName} ${department}`);

    if (isProbe || inspection.isThreat) {
      const threatScore = Math.max(inspection.threatScore, isProbe ? 65 : 0);
      const threatLevel =
        threatScore >= 75 ? 'dangerous' : threatScore >= 40 ? 'suspicious' : inspection.threatLevel;
      const reasonText = inspection.reasons.length > 0
        ? inspection.reasons.join(' | ')
        : `Percobaan akses halaman tidak dikenal (${rawPath})`;

      const log = logSecurityEvent(req, {
        eventType: 'intrusion',
        userName,
        department,
        subject: `[INTRUSI] Percobaan akses mencurigakan: ${rawPath}`,
        sender: rawPath,
        threatLevel,
        threatScore,
        path: rawPath,
        reason: reasonText,
        analyzedWith: 'DetectorLantra Intrusion Guard'
      });

      return NextResponse.json({ success: true, flagged: true, log });
    }

    const log = logSecurityEvent(req, {
      eventType: 'access',
      userName,
      department,
      subject: `[AKSES] Pengunjung membuka aplikasi (${rawPath})`,
      sender: rawPath,
      threatLevel: 'safe',
      threatScore: 0,
      path: rawPath,
      reason: 'Akses normal ke halaman aplikasi',
      analyzedWith: 'DetectorLantra Access Monitor'
    });

    return NextResponse.json({ success: true, flagged: false, log });
  } catch (error) {
    console.error('Failed to record access log:', error);
    return NextResponse.json({ error: 'Gagal mencatat akses' }, { status: 500 });
  }
}
