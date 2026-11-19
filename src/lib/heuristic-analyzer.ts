import { EmailAnalysisInput, EmailAnalysisResult, ThreatFactor, ThreatLevel } from '@/types/email';

// Helper to match whole words only to avoid false positives (e.g. 'bri' in 'pemberitahuan' or 'hybrid')
function hasWord(text: string, word: string): boolean {
  if (!text || !word) return false;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(^|[^a-zA-Z0-9])${escaped}([^a-zA-Z0-9]|$)`, 'i');
  return regex.test(text);
}

export function analyzeEmailHeuristically(input: EmailAnalysisInput, fallbackReason?: string): EmailAnalysisResult {
  const factors: ThreatFactor[] = [];
  let score = 0;

  const senderLower = (input.sender || '').toLowerCase();
  const replyToLower = (input.replyTo || '').toLowerCase();
  const subjectLower = (input.subject || '').toLowerCase();
  const bodyLower = (input.body || '').toLowerCase();
  const allText = `${subjectLower} ${bodyLower}`;

  // 1. SENDER & DOMAIN ANALYSIS
  const freeEmailDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'yopmail.com', 'mail.com'];
  const dangerousTLDs = ['.tk', '.xyz', '.online', '.top', '.click', '.club', '.ru', '.cf', '.gq', '.ml'];
  
  const majorBrands = [
    { name: 'BCA / KlikBCA', official: 'bca.co.id', keywords: ['bca', 'klikbca', 'keybca'] },
    { name: 'Bank Mandiri / Livin', official: 'bankmandiri.co.id', keywords: ['mandiri', 'livin'] },
    { name: 'BRI / BRImo', official: 'bri.co.id', keywords: ['bri', 'brimo', 'bank bri'] },
    { name: 'BNI', official: 'bni.co.id', keywords: ['bni', 'bank bni'] },
    { name: 'DHL / Logistics', official: 'dhl.com', keywords: ['dhl', 'dhl express'] },
    { name: 'FedEx', official: 'fedex.com', keywords: ['fedex'] },
    { name: 'Microsoft 365', official: 'microsoft.com', keywords: ['microsoft', 'office365', 'outlook 365'] },
    { name: 'Google Workspace', official: 'google.com', keywords: ['google workspace', 'google account'] },
    { name: 'PayPal', official: 'paypal.com', keywords: ['paypal'] },
    { name: 'Pamerindo Official', official: 'pamerindo.com', keywords: ['pamerindo'] },
  ];

  // Check Reply-To discrepancy
  if (replyToLower && senderLower && replyToLower !== senderLower) {
    const senderDomain = senderLower.split('@')[1]?.replace('>', '').trim();
    const replyDomain = replyToLower.split('@')[1]?.replace('>', '').trim();

    if (senderDomain && replyDomain && senderDomain !== replyDomain) {
      score += 25;
      factors.push({
        category: 'spoofing',
        title: 'Ketidakcocokan Alamat Pengirim (Reply-To Mismatch)',
        description: `Email dikirim dari "${senderDomain}", namun balasan diarahkan secara tersembunyi ke alamat berbeda: "${replyDomain}". Ini adalah tanda klasik email spoofing untuk menjebak balasan korban.`,
        severity: 'high',
        evidence: `From: ${input.sender} | Reply-To: ${input.replyTo}`
      });
    }
  }

  // Check Brand Impersonation vs Domain (USING WHOLE WORD BOUNDARIES ONLY)
  for (const brand of majorBrands) {
    const isBrandInSender = brand.keywords.some(k => hasWord(senderLower, k));
    const isBrandInBody = brand.keywords.some(k => hasWord(allText, k));

    if (isBrandInSender || isBrandInBody) {
      const isOfficialDomain = senderLower.includes(`@${brand.official}`) || senderLower.includes(`.${brand.official}`);
      const isFreeEmail = freeEmailDomains.some(d => senderLower.includes(`@${d}`));
      const hasSuspiciousTLD = dangerousTLDs.some(tld => senderLower.includes(tld));
      const hasFakePortalKeyword = senderLower.includes('-portal') || senderLower.includes('-verifikasi') || senderLower.includes('-security');

      if (!isOfficialDomain && (isFreeEmail || hasSuspiciousTLD || hasFakePortalKeyword)) {
        score += 35;
        factors.push({
          category: 'spoofing',
          title: `Penipuan Identitas Brand Resmi (${brand.name})`,
          description: `Email mengatasnamakan ${brand.name}, namun domain pengirim BUKAN domain resmi (${brand.official}). Pengirim menggunakan email pihak ketiga/gratisan yang mencurigakan.`,
          severity: 'critical',
          evidence: `Pengirim: ${input.sender}`
        });
        break;
      }
    }
  }

  // Check CEO / Executive Fraud (Whaling / BEC)
  const isCeoFraud = (hasWord(senderLower, 'ceo') || hasWord(senderLower, 'director') || hasWord(allText, 'strictly confidential') || hasWord(allText, 'confidential'))
    && freeEmailDomains.some(d => senderLower.includes(d))
    && (hasWord(allText, 'transfer') || hasWord(allText, 'pembayaran') || hasWord(allText, 'uang muka') || hasWord(allText, 'rtgs'));

  if (isCeoFraud) {
    score += 35;
    factors.push({
      category: 'social_engineering',
      title: 'Indikasi Serangan BEC / Whaling (Impersonasi Pimpinan / CEO)',
      description: 'Pengirim mengaku sebagai Direktur / CEO menggunakan email gratisan (seperti @gmail.com) dan meminta transfer dana mendesak dengan alasan rapat rahasia atau NDA.',
      severity: 'critical',
      evidence: `Subjek: ${input.subject}`
    });
  }

  // 2. SOCIAL ENGINEERING & URGENCY (MATCH WHOLE PHRASES)
  const urgencyKeywords = [
    '1x24 jam', '24 jam', '12 jam', 'segera', 'urgent', 'diblokir', 'permanen',
    'suspended', 'pembekuan', 'sebelum batas waktu', 'jangan abaikan', 'strictly confidential',
    'sebelum jam', 'denda'
  ];
  const matchedUrgency = urgencyKeywords.filter(w => allText.includes(w));
  if (matchedUrgency.length >= 2) {
    score += 20;
    factors.push({
      category: 'urgency',
      title: 'Taktik Manipulasi Psikologis & Urgensi Palsu (Fear & Panic)',
      description: `Email menggunakan kata-kata bernada panik atau batas waktu sempit (${matchedUrgency.slice(0, 3).join(', ')}) agar korban bertindak terburu-buru tanpa memverifikasi kebenaran informasi.`,
      severity: 'high',
      evidence: `Kata kunci terdeteksi: "${matchedUrgency.slice(0, 4).join('", "')}"`
    });
  }

  // Credential / Token Harvesting
  const credentialKeywords = ['keybca', 'pin internet banking', 'kata sandi', 'password', 'token', 'foto e-ktp', 'nomor telepon aktif', 'appli 1', 'appli 2', 'login?session'];
  const matchedCredentials = credentialKeywords.filter(w => allText.includes(w));
  if (matchedCredentials.length > 0) {
    score += 30;
    factors.push({
      category: 'social_engineering',
      title: 'Permintaan Data Kredensial Sensitif (Credential Harvesting)',
      description: `Pesan meminta data rahasia (${matchedCredentials.join(', ')}). Lembaga keuangan dan institusi terpercaya TIDAK PERNAH meminta PIN, Password, atau token melalui tautan email.`,
      severity: 'critical',
      evidence: `Target yang diminta: ${matchedCredentials.join(', ')}`
    });
  }

  // 3. SUSPICIOUS LINKS
  const links = input.links || [];
  const urlRegex = /(https?:\/\/[^\s]+)/gi;
  const extractedUrls = input.body.match(urlRegex) || [];
  const allUrls = Array.from(new Set([...links, ...extractedUrls]));

  let dangerousUrlFound = false;
  for (const url of allUrls) {
    const urlLower = url.toLowerCase();
    const isIPAddress = /https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(urlLower);
    const isShortener = ['bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'is.gd'].some(s => urlLower.includes(s));
    const hasBadExtension = ['.scr', '.exe', '.bat', '.iso', '.zip'].some(ext => urlLower.includes(ext));
    const hasSuspiciousTLD = dangerousTLDs.some(tld => urlLower.includes(tld));

    if (isIPAddress || isShortener || hasBadExtension || hasSuspiciousTLD) {
      dangerousUrlFound = true;
      score += 25;
      factors.push({
        category: 'links',
        title: 'Tautan / URL Berbahaya Terdeteksi',
        description: `Tautan "${url.length > 50 ? url.substring(0, 50) + '...' : url}" mengarah ke ${
          isIPAddress ? 'IP address mentah tanpa domain terdaftar' : 
          isShortener ? 'pemendek tautan yang menyembunyikan alamat asli' : 
          hasBadExtension ? 'file payload berbahaya yang langsung terunduh' : 
          'domain baru/berisiko tinggi'
        }.`,
        severity: 'high',
        evidence: url
      });
      break;
    }
  }

  // 4. MALWARE & DANGEROUS ATTACHMENTS
  const attachments = input.attachments || [];
  const dangerousExtensions = ['.exe', '.scr', '.bat', '.cmd', '.vbs', '.js', '.iso', '.img', '.apk', '.hta', '.docm', '.xlsm'];
  
  for (const att of attachments) {
    const attLower = att.toLowerCase();
    const isDoubleExt = /\.(pdf|doc|docx|jpg|png|xlsx)\.(exe|scr|bat|iso|apk)/i.test(attLower);
    const hasDangerousExt = dangerousExtensions.some(ext => attLower.endsWith(ext));

    if (isDoubleExt || hasDangerousExt) {
      score += 40;
      factors.push({
        category: 'malware',
        title: isDoubleExt ? 'Kamuflase Ekstensi Ganda (Double Extension Malware)' : 'Berkas Eksekusi Berbahaya (Malware Payload)',
        description: isDoubleExt
          ? `Berkas "${att}" menggunakan ekstensi ganda untuk mengelabui korban agar mengira ini adalah dokumen biasa, padahal sebenarnya adalah file program jahat (Trojan/Spyware).`
          : `Berkas "${att}" bertipe executable/disk image yang bisa langsung menginfeksi komputer korban saat dibuka.`,
        severity: 'critical',
        evidence: `Nama Lampiran: ${att}`
      });
      break;
    }
  }

  // Anti-antivirus social engineering in body
  if (allText.includes('nonaktifkan') && (allText.includes('antivirus') || allText.includes('real-time scanning') || allText.includes('keamanan'))) {
    score += 25;
    factors.push({
      category: 'malware',
      title: 'Instruksi Mematikan Antivirus (Antivirus Bypass Social Engineering)',
      description: 'Email secara terang-terangan membujuk korban untuk mematikan antivirus atau proteksi sistem demi membuka lampiran. Ini adalah taktik pasti distribusi malware!',
      severity: 'critical',
      evidence: 'Teks instruksi: nonaktifkan antivirus / scanning'
    });
  }

  // Final scoring & normalization
  const finalScore = Math.min(100, Math.max(0, score));
  let threatLevel: ThreatLevel = 'safe';
  if (finalScore >= 60) {
    threatLevel = 'dangerous';
  } else if (finalScore >= 25) {
    threatLevel = 'suspicious';
  }

  // Intent & Summary
  let summary = '';
  let attackerIntent = '';
  const recommendations: string[] = [];

  if (threatLevel === 'dangerous') {
    summary = `Peringatan Kritis! Email ini memiliki tingkat risiko sangat tinggi (${finalScore}/100) dan terindikasi kuat sebagai upaya phishing aktif atau penyebaran malware. Pengirim memalsukan identitas dan menggunakan manipulasi urgensi palsu.`;
    attackerIntent = 'Penyerang berupaya mencuri kredensial perbankan/login sensitif (Credential Harvesting) atau menyusupkan Trojan/Ransomware ke komputer Anda untuk menguasai data dan dana.';
    recommendations.push('JANGAN KLIK tautan apapun di dalam email ini!');
    recommendations.push('JANGAN UNDUH atau buka berkas lampiran yang disertakan!');
    recommendations.push('JANGAN masukkan User ID, PIN, Password, ataupun kode OTP/Token!');
    recommendations.push('Tandai email sebagai Spam / Phishing di email client Anda.');
    recommendations.push('Segera laporkan kepada Administrator Keamanan IT kantor atau customer care resmi.');
  } else if (threatLevel === 'suspicious') {
    summary = `Waspada! Email ini terdeteksi mencurigakan dengan skor ancaman ${finalScore}/100. Terdapat beberapa anomali pada identitas pengirim, konteks pesan mendesak, atau tautan yang memerlukan kehati-hatian ekstra.`;
    attackerIntent = 'Kemungkinan percobaan penipuan (BEC / Business Email Compromise) atau spam bertarget yang berusaha memancing respons finansial atau verifikasi kontak.';
    recommendations.push('Verifikasi langsung ke pengirim melalui jalur komunikasi lain (telepon/WhatsApp resmi yang sudah dikenal, bukan nomor di email).');
    recommendations.push('Jangan langsung mentransfer uang atau membagikan dokumen perusahaan.');
    recommendations.push('Periksa kembali alamat email pengirim huruf per huruf untuk memastikan tidak ada typosquatting.');
  } else {
    summary = `Email tampak normal dan aman (Skor Risiko: ${finalScore}/100). Tidak ditemukan pola phishing, penipuan identitas, tautan berbahaya, ataupun lampiran malware yang umum.`;
    attackerIntent = 'Tidak terdeteksi niat jahat. Pesan tampaknya merupakan korespondensi bisnis atau pengumuman resmi yang sah.';
    recommendations.push('Email dapat dibaca dan ditindaklanjuti secara wajar.');
    recommendations.push('Tetap terapkan prinsip kehati-hatian standar saat berinteraksi dengan tautan eksternal.');
  }

  const engineLabel = fallbackReason
    ? `Smart Heuristic Engine (Catatan: ${fallbackReason})`
    : 'Smart Heuristic Security Engine v2.6 (Fixed Word-Boundary Edition)';

  return {
    threatLevel,
    threatScore: finalScore,
    summary,
    attackerIntent,
    threatFactors: factors,
    technicalDetails: {
      senderAuthenticity: factors.some(f => f.category === 'spoofing') ? 'Gagal: Terindikasi Spoofing / Domain Palsu' : 'Valid: Sesuai dengan pengirim resmi',
      domainCheck: factors.some(f => f.category === 'spoofing') ? 'Domain mencurigakan atau bukan milik institusi resmi' : 'Domain tampak kredibel',
      linkSafety: dangerousUrlFound ? 'Ditemukan URL mencurigakan / berbahaya' : allUrls.length > 0 ? 'Tautan standar / tidak terdaftar dalam blacklist' : 'Tidak ada tautan eksternal',
      attachmentRisk: factors.some(f => f.category === 'malware') ? 'BERBAHAYA: Ekstensi payload / executable terdeteksi' : attachments.length > 0 ? 'Lampiran dokumen standar' : 'Tidak ada lampiran'
    },
    recommendations,
    analyzedWith: engineLabel,
    timestamp: new Date().toISOString()
  };
}
