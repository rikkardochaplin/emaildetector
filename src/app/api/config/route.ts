import { NextResponse } from 'next/server';

export async function GET() {
  const hasServerKey = Boolean(
    process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY
  );

  return NextResponse.json({
    hasServerGemini: hasServerKey,
    defaultProvider: hasServerKey ? 'gemini' : 'local',
    engineName: hasServerKey ? 'Google Gemini AI' : 'Smart Heuristics v2.6'
  });
}
