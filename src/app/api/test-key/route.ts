import { NextRequest, NextResponse } from 'next/server';
import { inspectRequestSecurity, logSecurityEvent } from '@/lib/security-logger';

interface GeminiModelItem {
  name: string;
  displayName?: string;
  description?: string;
  supportedGenerationMethods?: string[];
}

export async function POST(req: NextRequest) {
  try {
    const inspection = inspectRequestSecurity(req);
    if (inspection.isThreat) {
      logSecurityEvent(req, {
        eventType: 'intrusion',
        userName: 'API Client',
        department: 'Eksternal',
        subject: '[INTRUSI] Aktivitas mencurigakan pada /api/test-key',
        sender: '/api/test-key',
        threatLevel: inspection.threatLevel,
        threatScore: inspection.threatScore,
        path: '/api/test-key',
        reason: inspection.reasons.join(' | '),
        analyzedWith: 'DetectorLantra Intrusion Guard'
      });
    }

    const body = await req.json().catch(() => ({}));
    const key = (body.apiKey && typeof body.apiKey === 'string' && body.apiKey.trim())
      ? body.apiKey.trim()
      : (process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || '').trim();

    if (!key) {
      return NextResponse.json({ valid: false, error: 'Kunci API kosong dan belum dikonfigurasi di server.' }, { status: 400 });
    }

    // 1. Query Google AI Studio ModelService.ListModels via header (avoid key in URL query string)
    const listUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
    const listRes = await fetch(listUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key
      },
      cache: 'no-store'
    });

    if (!listRes.ok) {
      const errJson = await listRes.json().catch(() => null);
      const errMsg = errJson?.error?.message || `Status HTTP ${listRes.status}`;
      return NextResponse.json({
        valid: false,
        error: `Google API Error: ${errMsg}`
      }, { status: 400 });
    }

    const listData = await listRes.json();
    const allModels: GeminiModelItem[] = listData.models || [];

    // Filter models that support generateContent
    const supportedModels = allModels
      .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
      .map((m) => m.name.replace(/^models\//, ''));

    if (supportedModels.length === 0) {
      return NextResponse.json({
        valid: false,
        error: 'API Key valid, namun tidak ditemukan model yang mendukung generateContent pada akun ini.'
      }, { status: 400 });
    }

    // Pick best model based on priority
    const priorityOrder = [
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-2.5-pro',
      'gemini-2.0-pro',
      'gemini-1.5-flash',
      'gemini-1.5-pro',
      'gemini-pro'
    ];

    let chosenModel = supportedModels[0];
    for (const p of priorityOrder) {
      const found = supportedModels.find(m => m === p || m.startsWith(p));
      if (found) {
        chosenModel = found;
        break;
      }
    }

    // 2. Perform a test ping generation with chosenModel
    const testGenUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosenModel)}:generateContent`;
    const genRes = await fetch(testGenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Balas hanya dengan kata: OK' }] }]
      }),
      cache: 'no-store'
    });

    if (!genRes.ok) {
      const genErr = await genRes.json().catch(() => null);
      const genErrMsg = genErr?.error?.message || `HTTP ${genRes.status}`;
      return NextResponse.json({
        valid: false,
        error: `Model ${chosenModel} gagal diuji: ${genErrMsg}`,
        supportedModels
      }, { status: 400 });
    }

    const isServerKey = !body.apiKey;
    return NextResponse.json({
      valid: true,
      activeModel: chosenModel,
      supportedModels,
      isServerKey,
      message: `Sukses! Kunci ${isServerKey ? 'Sistem Server' : 'Anda'} aktif dan mendukung model: ${chosenModel}`
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Gagal menghubungi server Google Gemini.';
    return NextResponse.json({ valid: false, error: message }, { status: 500 });
  }
}
