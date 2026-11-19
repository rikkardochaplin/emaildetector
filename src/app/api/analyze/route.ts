import { NextRequest, NextResponse } from 'next/server';
import { EmailAnalysisInput, EmailAnalysisResult } from '@/types/email';
import { analyzeEmailHeuristically } from '@/lib/heuristic-analyzer';
import { addLog } from '@/lib/logs-store';

function parseRawEmailHeaders(raw: string): Partial<EmailAnalysisInput> {
  const result: Partial<EmailAnalysisInput> = {
    links: [],
    attachments: []
  };

  const lines = raw.split(/\r?\n/);
  let isBody = false;
  const bodyLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (!isBody) {
      if (line.trim() === '') {
        isBody = true;
        continue;
      }

      if (/^from:\s*/i.test(line)) {
        result.sender = line.replace(/^from:\s*/i, '').trim();
      } else if (/^reply-to:\s*/i.test(line)) {
        result.replyTo = line.replace(/^reply-to:\s*/i, '').trim();
      } else if (/^subject:\s*/i.test(line)) {
        result.subject = line.replace(/^subject:\s*/i, '').trim();
      }
    } else {
      bodyLines.push(line);
    }
  }

  result.body = bodyLines.join('\n').trim();

  // Extract links
  const urlMatches = result.body.match(/(https?:\/\/[^\s<>"']+)/gi);
  if (urlMatches) {
    result.links = Array.from(new Set(urlMatches));
  }

  return result;
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    let input: EmailAnalysisInput = {
      sender: data.sender || '',
      replyTo: data.replyTo || '',
      subject: data.subject || '',
      body: data.body || '',
      links: data.links || [],
      attachments: data.attachments || [],
      rawEmail: data.rawEmail || ''
    };

    // If raw email is provided and fields are empty, parse it
    if (input.rawEmail && (!input.sender || !input.subject || !input.body)) {
      const parsed = parseRawEmailHeaders(input.rawEmail);
      input.sender = input.sender || parsed.sender || 'Unknown Sender';
      input.replyTo = input.replyTo || parsed.replyTo || '';
      input.subject = input.subject || parsed.subject || 'No Subject';
      input.body = input.body || parsed.body || input.rawEmail;
      if (parsed.links && parsed.links.length > 0) {
        input.links = Array.from(new Set([...(input.links || []), ...parsed.links]));
      }
    }

    const apiKey = data.apiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const provider = data.provider || (apiKey ? 'gemini' : 'local');

    let analysisResult: EmailAnalysisResult | null = null;

    // If Gemini API is available and requested
    if (apiKey && (provider === 'gemini' || provider === 'auto')) {
      try {
        analysisResult = await analyzeWithGemini(input, apiKey);
      } catch (aiErr) {
        console.error('Gemini AI failed, falling back to heuristic engine:', aiErr);
      }
    }

    // Default or fallback to Smart Heuristic Engine
    if (!analysisResult) {
      analysisResult = analyzeEmailHeuristically(input);
    }

    // Extract requester metadata for Audit Logs
    const forwardedFor = req.headers.get('x-forwarded-for');
    const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : req.headers.get('x-real-ip') || '127.0.0.1';
    const country = req.headers.get('x-vercel-ip-country');
    const city = req.headers.get('x-vercel-ip-city');
    const location = country ? `${city || 'Unknown'}, ${country}` : 'Localhost / Internal';
    const userAgent = req.headers.get('user-agent') || 'Browser Client';

    // Record Log Entry
    const logEntry = addLog({
      userName: data.userName || 'Staf Pamerindo',
      department: data.department || 'Operasional',
      emailSubject: input.subject || '(Tanpa Subjek)',
      sender: input.sender || '(Pengirim Tidak Diketahui)',
      threatLevel: analysisResult.threatLevel,
      threatScore: analysisResult.threatScore,
      ip,
      location,
      userAgent,
      analyzedWith: analysisResult.analyzedWith
    });

    return NextResponse.json({
      ...analysisResult,
      logged: true,
      logId: logEntry.id
    });
  } catch (error: unknown) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Gagal menganalisis email. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}

async function analyzeWithGemini(input: EmailAnalysisInput, apiKey: string): Promise<EmailAnalysisResult | null> {
  const prompt = `Anda adalah seorang Analis Keamanan Siber (Cybersecurity Threat Analyst) ahli spesialis deteksi Phishing, Malware, Business Email Compromise (BEC), dan Email Spoofing.
Lakukan analisis mendalam terhadap email berikut dan berikan penilaian dalam format JSON valid tanpa tanda markdown (hanya JSON mentah).

Data Email:
- Pengirim (From): ${input.sender}
- Balasan (Reply-To): ${input.replyTo || 'Tidak ada'}
- Subjek: ${input.subject}
- Isi Pesan:
${input.body}
- Tautan / Links: ${(input.links || []).join(', ') || 'Tidak ada'}
- Lampiran / Attachments: ${(input.attachments || []).join(', ') || 'Tidak ada'}

Instruksi Analisis:
1. Tentukan threatLevel: 'safe' | 'suspicious' | 'dangerous'
2. threatScore: angka bulat 0 - 100 (0 sangat aman, 100 sangat berbahaya/malware/phishing aktif)
3. summary: Ringkasan singkat risiko dalam Bahasa Indonesia (2-3 kalimat)
4. attackerIntent: Penjelasan niat jahat penyerang dalam Bahasa Indonesia (apa yang mereka incar, misal: pencurian akun bank, penyebaran malware trojan, pemerasan, dll.)
5. threatFactors: Array objek [ { category: 'spoofing'|'social_engineering'|'links'|'malware'|'urgency', title: string, description: string, severity: 'low'|'medium'|'high'|'critical', evidence?: string } ]
6. technicalDetails: { senderAuthenticity: string, domainCheck: string, linkSafety: string, attachmentRisk: string }
7. recommendations: Array string berisi langkah pencegahan konkret (Bahasa Indonesia)

Balas HANYA dengan JSON valid yang sesuai struktur tersebut.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2
      }
    }),
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error(`Gemini API returned status ${response.status}`);
  }

  const jsonResponse = await response.json();
  const rawText = jsonResponse.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return null;

  const parsed = JSON.parse(rawText);
  return {
    threatLevel: parsed.threatLevel || 'suspicious',
    threatScore: typeof parsed.threatScore === 'number' ? parsed.threatScore : 50,
    summary: parsed.summary || 'Analisis selesai.',
    attackerIntent: parsed.attackerIntent || 'Tidak dapat menentukan niat penyerang.',
    threatFactors: parsed.threatFactors || [],
    technicalDetails: parsed.technicalDetails || {
      senderAuthenticity: 'Telah diperiksa oleh Gemini AI',
      domainCheck: 'Domain diperiksa',
      linkSafety: 'Tautan diperiksa',
      attachmentRisk: 'Lampiran diperiksa'
    },
    recommendations: parsed.recommendations || ['Selalu berhati-hati saat menerima email dari pengirim yang tidak dikenal.'],
    analyzedWith: 'Gemini 2.5 Flash AI Engine',
    timestamp: new Date().toISOString()
  };
}
