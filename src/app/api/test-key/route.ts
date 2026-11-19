import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { apiKey } = await req.json();

    if (!apiKey || typeof apiKey !== 'string' || apiKey.trim() === '') {
      return NextResponse.json({ valid: false, error: 'Kunci API kosong.' }, { status: 400 });
    }

    const key = apiKey.trim();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Balas hanya dengan kata: OK' }] }]
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      const message = err?.error?.message || `Status HTTP ${response.status}`;
      return NextResponse.json({ valid: false, error: message }, { status: 400 });
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    return NextResponse.json({
      valid: true,
      model: 'gemini-1.5-flash',
      response: text?.trim() || 'OK'
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Gagal menghubungi server Google Gemini.';
    return NextResponse.json({ valid: false, error: message }, { status: 500 });
  }
}
