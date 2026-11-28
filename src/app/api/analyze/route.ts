import { NextRequest, NextResponse } from 'next/server';
import { EmailAnalysisInput, EmailAnalysisResult } from '@/types/email';
import { analyzeEmailHeuristically } from '@/lib/heuristic-analyzer';
import { addLog } from '@/lib/logs-store';
import { inspectRequestSecurity, logSecurityEvent } from '@/lib/security-logger';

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

    const inspection = inspectRequestSecurity(
      req,
      `${data.userName || ''} ${data.department || ''} ${data.provider || ''}`
    );
    if (inspection.isThreat) {
      logSecurityEvent(req, {
        eventType: 'intrusion',
        userName: data.userName || 'API Client',
        department: data.department || 'Eksternal',
        subject: '[INTRUSI] Aktivitas mencurigakan pada /api/analyze',
        sender: '/api/analyze',
        threatLevel: inspection.threatLevel,
        threatScore: inspection.threatScore,
        path: '/api/analyze',
        reason: inspection.reasons.join(' | '),
        analyzedWith: 'DetectorLantra Intrusion Guard'
      });
    }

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

    const serverApiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || '').trim();
    const apiKey = (data.apiKey && typeof data.apiKey === 'string' && data.apiKey.trim()) ? data.apiKey.trim() : serverApiKey;
    const provider = data.provider || (apiKey ? 'gemini' : 'local');
    const customModel = data.customModel;

    let analysisResult: EmailAnalysisResult | null = null;
    let fallbackNotice = '';

    // If API Key is present, ALWAYS prioritize Gemini AI unless explicitly set to local
    if (apiKey && provider !== 'local') {
      try {
        analysisResult = await analyzeWithGemini(input, apiKey, customModel);
      } catch (aiErr: unknown) {
        const errMsg = aiErr instanceof Error ? aiErr.message : String(aiErr);
        console.error('Gemini AI call failed:', errMsg);
        fallbackNotice = `Gemini AI tidak dapat merespons (${errMsg}). Menggunakan mesin heuristik lokal.`;
      }
    }

    // Default or fallback to Smart Heuristic Engine
    if (!analysisResult) {
      analysisResult = analyzeEmailHeuristically(input, fallbackNotice);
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
      eventType: 'scan',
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

async function getAvailableModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
      headers: {
        'x-goog-api-key': apiKey
      },
      cache: 'no-store'
    });
    if (res.ok) {
      const data = await res.json();
      const models = data.models || [];
      return models
        .filter((m: { supportedGenerationMethods?: string[] }) => m.supportedGenerationMethods?.includes('generateContent'))
        .map((m: { name: string }) => m.name.replace(/^models\//, ''));
    }
  } catch {
    // Ignore list failures
  }
  return [];
}

async function analyzeWithGemini(
  input: EmailAnalysisInput, 
  apiKey: string,
  preferredModel?: string
): Promise<EmailAnalysisResult> {
  const prompt = `Anda adalah seorang Analis Keamanan Siber (Cybersecurity Threat Analyst) ahli spesialis deteksi Phishing, Malware, Business Email Compromise (BEC), dan Email Spoofing.
Lakukan analisis mendalam terhadap email berikut dan berikan penilaian dalam format JSON valid tanpa tanda markdown (hanya JSON mentah).

Data Email yang diperiksa:
- Pengirim (From): ${input.sender}
- Balasan (Reply-To): ${input.replyTo || 'Tidak ada'}
- Subjek: ${input.subject}
- Isi Pesan:
${input.body}
- Tautan / Links: ${(input.links || []).join(', ') || 'Tidak ada'}
- Lampiran / Attachments: ${(input.attachments || []).join(', ') || 'Tidak ada'}

Instruksi Analisis:
1. threatLevel: 'safe' | 'suspicious' | 'dangerous'
2. threatScore: angka bulat 0 - 100 (0 sangat aman, 100 sangat berbahaya/malware/phishing aktif)
3. summary: Ringkasan singkat risiko dalam Bahasa Indonesia (2-3 kalimat)
4. attackerIntent: Penjelasan niat jahat penyerang dalam Bahasa Indonesia (apa yang mereka incar, misal: pencurian akun bank, penyebaran malware trojan, pemerasan, atau tidak ada niat jahat jika aman)
5. threatFactors: Array objek [ { category: 'spoofing'|'social_engineering'|'links'|'malware'|'urgency', title: string, description: string, severity: 'low'|'medium'|'high'|'critical', evidence?: string } ]. JANGAN sebutkan bank atau brand tertentu jika memang TIDAK ADA di email tersebut!
6. technicalDetails: { senderAuthenticity: string, domainCheck: string, linkSafety: string, attachmentRisk: string }
7. recommendations: Array string berisi langkah pencegahan konkret (Bahasa Indonesia)

PENTING: Balas HANYA dengan JSON valid yang sesuai struktur tersebut. Jangan tambahkan penjelasan teks di luar JSON.`;

  // Dynamically discover supported models for this specific API key
  const discoveredModels = await getAvailableModels(apiKey);
  const safePreferredModel =
    preferredModel && /^[a-zA-Z0-9._-]+$/.test(preferredModel.trim())
      ? preferredModel.trim()
      : undefined;

  const fallbackList = [
    safePreferredModel,
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-flash-latest',
    ...discoveredModels,
    'gemini-2.5-pro',
    'gemini-1.5-flash',
    'gemini-pro'
  ].filter(Boolean) as string[];

  // Deduplicate while preserving order
  const modelsToTry = Array.from(new Set(fallbackList));
  let lastError: Error | null = null;

  for (const model of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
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
        const errJson = await response.json().catch(() => null);
        const errMsg = errJson?.error?.message || `HTTP ${response.status}`;
        throw new Error(`${model}: ${errMsg}`);
      }

      const jsonResponse = await response.json();
      const rawText = jsonResponse.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error(`Model ${model} mengembalikan respons kosong.`);
      }

      // Clean markdown fences if any
      let cleanJson = rawText.trim();
      if (cleanJson.startsWith('```json')) {
        cleanJson = cleanJson.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanJson.startsWith('```')) {
        cleanJson = cleanJson.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      const parsed = JSON.parse(cleanJson);
      return {
        threatLevel: parsed.threatLevel || 'suspicious',
        threatScore: typeof parsed.threatScore === 'number' ? parsed.threatScore : 50,
        summary: parsed.summary || 'Analisis AI selesai.',
        attackerIntent: parsed.attackerIntent || 'Tidak dapat menentukan niat penyerang.',
        threatFactors: parsed.threatFactors || [],
        technicalDetails: parsed.technicalDetails || {
          senderAuthenticity: 'Telah diperiksa oleh Gemini AI',
          domainCheck: 'Domain diperiksa',
          linkSafety: 'Tautan diperiksa',
          attachmentRisk: 'Lampiran diperiksa'
        },
        recommendations: parsed.recommendations || ['Selalu berhati-hati saat menerima email dari pengirim yang tidak dikenal.'],
        analyzedWith: `Google Gemini AI (${model})`,
        timestamp: new Date().toISOString()
      };
    } catch (err: unknown) {
      lastError = err instanceof Error ? err : new Error(String(err));
      console.warn(`Failed with model ${model}, trying next...`, lastError.message);
    }
  }

  throw lastError || new Error('Semua model Gemini gagal dihubungi.');
}
