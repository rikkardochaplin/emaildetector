'use client';

import React, { useState, useEffect } from 'react';
import { XpTitlebar } from '@/components/xp/XpTitlebar';
import { XpMenuBar } from '@/components/xp/XpMenuBar';
import { XpToolbar } from '@/components/xp/XpToolbar';
import { XpSidebar } from '@/components/xp/XpSidebar';
import { XpProgressBar } from '@/components/xp/XpProgressBar';
import { XpResultCard } from '@/components/xp/XpResultCard';
import { XpOptionsModal } from '@/components/xp/XpOptionsModal';
import { XpEventViewer } from '@/components/xp/XpEventViewer';
import { XpTaskbar } from '@/components/xp/XpTaskbar';
import { SAMPLE_EMAILS } from '@/lib/samples';
import { EmailAnalysisInput, EmailAnalysisResult, ApiConfig } from '@/types/email';
import { sound } from '@/lib/sound';
import { 
  Mail, 
  Send, 
  FileText, 
  Paperclip, 
  Link2, 
  Sparkles,
  Info,
  User,
  History,
  Building2
} from 'lucide-react';

export default function HomePage() {
  // Mode: 'structured' | 'raw'
  const [inputMode, setInputMode] = useState<'structured' | 'raw'>('structured');

  // User / Operator info for Audit Logging
  const [userName, setUserName] = useState('Staf Pamerindo');
  const [department, setDepartment] = useState('Umum & Keamanan');
  const [isEditingUser, setIsEditingUser] = useState(false);

  // Input states
  const [sender, setSender] = useState('');
  const [replyTo, setReplyTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [linksText, setLinksText] = useState('');
  const [attachmentsText, setAttachmentsText] = useState('');
  const [rawEmail, setRawEmail] = useState('');

  // App states
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState('');
  const [result, setResult] = useState<EmailAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isEventViewerOpen, setIsEventViewerOpen] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);

  // AI Configuration (stored in localStorage)
  const [config, setConfig] = useState<ApiConfig>({
    provider: 'gemini',
    apiKey: ''
  });
  const [hasServerGemini, setHasServerGemini] = useState(false);

  // Load user & config from localStorage + check server Gemini status
  useEffect(() => {
    let savedLocalConfig: ApiConfig | null = null;
    try {
      const saved = localStorage.getItem('xp_mailshield_config');
      if (saved) {
        savedLocalConfig = JSON.parse(saved);
        if (savedLocalConfig) setConfig(savedLocalConfig);
      }
      const savedUser = localStorage.getItem('xp_mailshield_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed.userName) setUserName(parsed.userName);
        if (parsed.department) setDepartment(parsed.department);
      }
    } catch {
      // Ignore
    }

    fetch('/api/config')
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg.hasServerGemini) {
          setHasServerGemini(true);
          // If user hasn't explicitly entered a custom key, default provider to gemini
          setConfig((prev) => {
            if (!prev.apiKey) {
              return { ...prev, provider: 'gemini' };
            }
            return prev;
          });
        }
      })
      .catch(() => {});

    // Record visitor access once per browser session
    try {
      if (!sessionStorage.getItem('detectorlantra_session_logged')) {
        sessionStorage.setItem('detectorlantra_session_logged', '1');
        let currentName = 'Staf Pamerindo';
        let currentDept = 'Umum & Keamanan';
        const savedUser = localStorage.getItem('xp_mailshield_user');
        if (savedUser) {
          const parsed = JSON.parse(savedUser);
          if (parsed.userName) currentName = parsed.userName;
          if (parsed.department) currentDept = parsed.department;
        }
        fetch('/api/access-log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            path: window.location.pathname + window.location.search,
            userName: currentName,
            department: currentDept
          })
        })
          .then((r) => r.json())
          .then((res) => {
            if (res?.log) {
              const existing = localStorage.getItem('xp_mailshield_audit_logs');
              const parsedLogs = existing ? JSON.parse(existing) : [];
              parsedLogs.unshift(res.log);
              localStorage.setItem('xp_mailshield_audit_logs', JSON.stringify(parsedLogs.slice(0, 200)));
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSaveUser = () => {
    sound.playClick();
    setIsEditingUser(false);
    try {
      localStorage.setItem('xp_mailshield_user', JSON.stringify({ userName, department }));
    } catch {
      // Ignore
    }
  };

  const handleSaveConfig = (newConfig: ApiConfig) => {
    setConfig(newConfig);
    try {
      localStorage.setItem('xp_mailshield_config', JSON.stringify(newConfig));
    } catch {
      // Ignore
    }
  };

  const handleToggleSound = () => {
    const next = !isSoundEnabled;
    setIsSoundEnabled(next);
    sound.enabled = next;
  };

  const handleSelectSample = (sampleId: string) => {
    const sample = SAMPLE_EMAILS.find((s) => s.id === sampleId);
    if (!sample) return;

    sound.playClick();
    setSender(sample.sender);
    setReplyTo(sample.replyTo || '');
    setSubject(sample.subject);
    setBody(sample.body);
    setLinksText((sample.links || []).join('\n'));
    setAttachmentsText((sample.attachments || []).join(', '));
    setRawEmail('');
    setInputMode('structured');
    setResult(null);
    setErrorMsg(null);
  };

  const handleClear = () => {
    sound.playClick();
    setSender('');
    setReplyTo('');
    setSubject('');
    setBody('');
    setLinksText('');
    setAttachmentsText('');
    setRawEmail('');
    setResult(null);
    setErrorMsg(null);
  };

  const handleScan = async () => {
    // Basic validation
    if (inputMode === 'structured' && !body.trim() && !subject.trim() && !sender.trim()) {
      sound.playError();
      setErrorMsg('Mohon isi minimal salah satu kolom (Pengirim, Subjek, atau Isi Pesan) untuk diperiksa.');
      return;
    }
    if (inputMode === 'raw' && !rawEmail.trim()) {
      sound.playError();
      setErrorMsg('Mohon tempelkan teks email mentah (headers/body) sebelum memulai scan.');
      return;
    }

    setErrorMsg(null);
    setIsScanning(true);
    setResult(null);

    // Simulate animated XP scanning stages
    setScanStep('1/3 Memeriksa integritas header & domain pengirim...');
    sound.playClick();

    setTimeout(() => {
      setScanStep('2/3 Menganalisis pola kata manipulatif & mencatat log audit...');
    }, 700);

    setTimeout(() => {
      setScanStep('3/3 Menilai risiko tautan URL dan muatan lampiran dengan AI...');
    }, 1400);

    const links = linksText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const attachments = attachmentsText
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);

    const payload: EmailAnalysisInput & { 
      apiKey?: string; 
      provider?: string;
      customModel?: string;
      userName: string;
      department: string;
    } = {
      sender,
      replyTo,
      subject,
      body,
      links,
      attachments,
      rawEmail: inputMode === 'raw' ? rawEmail : '',
      apiKey: config.apiKey,
      provider: config.provider,
      customModel: config.customModel,
      userName: userName.trim() || 'Staf Pamerindo',
      department: department.trim() || 'Umum'
    };

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Gagal menghubungi server analisis.');
      }

      const data: EmailAnalysisResult & { logId?: string } = await response.json();

      // Save to client-side localStorage audit logs so it persists 100% in serverless
      try {
        const clientLogEntry = {
          id: data.logId || `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          userName: userName.trim() || 'Staf Pamerindo',
          department: department.trim() || 'Umum',
          emailSubject: subject || (inputMode === 'raw' ? 'Raw Email Scan' : '(Tanpa Subjek)'),
          sender: sender || '(Pengirim Tidak Diketahui)',
          threatLevel: data.threatLevel,
          threatScore: data.threatScore,
          ip: 'Client / Web',
          location: 'Vercel Web App',
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Browser Client',
          analyzedWith: data.analyzedWith
        };
        const existing = localStorage.getItem('xp_mailshield_audit_logs');
        const parsed = existing ? JSON.parse(existing) : [];
        parsed.unshift(clientLogEntry);
        localStorage.setItem('xp_mailshield_audit_logs', JSON.stringify(parsed.slice(0, 200)));
      } catch (e) {
        console.error('Failed to save log locally:', e);
      }
      
      // Delay slightly for nostalgic scanning feel
      setTimeout(() => {
        setIsScanning(false);
        setResult(data);
        if (data.threatLevel === 'dangerous') {
          sound.playError();
        } else {
          sound.playScanSuccess();
        }
      }, 1600);
    } catch (err: unknown) {
      console.error(err);
      setIsScanning(false);
      sound.playError();
      setErrorMsg('Terjadi kesalahan saat melakukan analisis. Silakan periksa koneksi atau coba lagi.');
    }
  };

  return (
    <div className="min-h-[100dvh] pb-16 sm:pb-12 flex flex-col items-center justify-start p-1.5 sm:p-4 text-xs">
      {/* Options Dialog Modal */}
      <XpOptionsModal
        isOpen={isOptionsOpen}
        onClose={() => setIsOptionsOpen(false)}
        config={config}
        onSaveConfig={handleSaveConfig}
        hasServerGemini={hasServerGemini}
      />

      {/* Event Viewer Logs Modal */}
      <XpEventViewer
        isOpen={isEventViewerOpen}
        onClose={() => setIsEventViewerOpen(false)}
      />

      {/* Main Window */}
      <div className="xp-window w-full max-w-5xl flex flex-col my-auto">
        {/* Title Bar */}
        <XpTitlebar
          title="DetectorLantra - [AI Phishing, Spam & Malware Inspector]"
          onClose={() => alert('Jendela ditutup. Silakan muat ulang halaman untuk membuka kembali.')}
        />

        {/* Menu Bar */}
        <XpMenuBar
          onNewScan={handleClear}
          onOpenOptions={() => setIsOptionsOpen(true)}
          onOpenLogs={() => setIsEventViewerOpen(true)}
          onOpenAbout={() => setIsOptionsOpen(true)}
          onToggleSound={handleToggleSound}
          isSoundEnabled={isSoundEnabled}
        />

        {/* Toolbar */}
        <XpToolbar
          onScan={handleScan}
          onClear={handleClear}
          onSelectSample={handleSelectSample}
          onOpenOptions={() => setIsOptionsOpen(true)}
          onOpenLogs={() => setIsEventViewerOpen(true)}
          isScanning={isScanning}
          isSoundEnabled={isSoundEnabled}
          onToggleSound={handleToggleSound}
        />

        {/* Operator / User Banner for Audit Tracking */}
        <div className="bg-[#f2efe4] border-b border-[#d8d6c8] px-2.5 sm:px-3 py-1.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-[11px] select-none">
          <div className="flex items-center gap-1.5 text-gray-700 flex-wrap">
            <User className="w-3.5 h-3.5 text-blue-700 shrink-0" />
            <span className="font-semibold text-gray-800">Operator Audit:</span>
            {isEditingUser ? (
              <div className="flex items-center gap-1 flex-wrap">
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Nama Pengguna"
                  className="xp-input px-1.5 py-0.5 text-[11px] w-28 sm:w-36"
                />
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Divisi"
                  className="xp-input px-1.5 py-0.5 text-[11px] w-24 sm:w-28"
                />
                <button
                  type="button"
                  onClick={handleSaveUser}
                  className="xp-btn px-2 py-0.5 font-bold text-emerald-800"
                >
                  Simpan
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 flex-wrap">
                <strong className="text-blue-900">{userName}</strong>
                <span className="text-gray-400">|</span>
                <span className="flex items-center gap-0.5 text-gray-600">
                  <Building2 className="w-3 h-3 text-gray-400 shrink-0" />
                  {department}
                </span>
                <button
                  type="button"
                  onClick={() => setIsEditingUser(true)}
                  className="text-blue-700 hover:underline ml-1 text-[10px]"
                >
                  (Ubah)
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setIsEventViewerOpen(true);
              }}
              className="text-[#002eab] hover:underline flex items-center gap-1 font-semibold text-[11px]"
            >
              <History className="w-3 h-3 text-purple-700 shrink-0" />
              <span>Lihat Rekap Log Pengguna (Event Viewer)</span>
            </button>
          </div>
        </div>

        {/* Body Split: Sidebar + Main Content */}
        <div className="flex flex-col md:flex-row min-h-[500px]">
          {/* Left Explorer Sidebar */}
          <XpSidebar
            onSelectSample={handleSelectSample}
            onOpenOptions={() => setIsOptionsOpen(true)}
            onOpenLogs={() => setIsEventViewerOpen(true)}
            currentEngine={
              hasServerGemini || config.apiKey || config.provider === 'gemini'
                ? 'Google Gemini AI'
                : 'Smart Heuristics v2.6'
            }
          />

          {/* Right Main Work Area */}
          <main className="flex-1 bg-white p-2.5 sm:p-4 flex flex-col gap-3 overflow-y-auto max-h-none md:max-h-[calc(100dvh-170px)]">
            {/* Mode Switcher Tabs */}
            <div className="flex items-center justify-between border-b border-[#7f9db9] pb-1.5 flex-wrap gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setInputMode('structured');
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-t-xs border-t border-l border-r ${
                    inputMode === 'structured'
                      ? 'bg-white border-[#7f9db9] text-blue-900 shadow-xs'
                      : 'bg-[#ece9d8] border-[#b0af9f] text-gray-700 hover:bg-[#f4f2e9]'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-blue-600" />
                    Formulir Standar
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setInputMode('raw');
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-t-xs border-t border-l border-r ${
                    inputMode === 'raw'
                      ? 'bg-white border-[#7f9db9] text-blue-900 shadow-xs'
                      : 'bg-[#ece9d8] border-[#b0af9f] text-gray-700 hover:bg-[#f4f2e9]'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-orange-600" />
                    Raw Email / Header EML
                  </span>
                </button>
              </div>

              {/* Engine Badge */}
              <div className="flex items-center gap-1.5 text-[11px] text-gray-600 bg-[#f5f4eb] px-2 py-0.5 border border-[#d8d6c8] rounded-xs">
                <Sparkles className="w-3 h-3 text-blue-600" />
                <span>Mesin Aktif:</span>
                <strong className="text-blue-900">
                  {hasServerGemini || config.apiKey || config.provider === 'gemini'
                    ? 'Google Gemini AI'
                    : 'Smart Heuristics'}
                </strong>
              </div>
            </div>

            {/* Error Banner */}
            {errorMsg && (
              <div className="p-2.5 bg-red-50 border border-red-500 text-red-800 rounded-xs flex items-center justify-between gap-2">
                <span>{errorMsg}</span>
                <button
                  onClick={() => setErrorMsg(null)}
                  className="font-bold text-red-700 hover:text-red-900"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Structured Form Input */}
            {inputMode === 'structured' && (
              <div className="flex flex-col gap-2.5">
                {/* Row 1: Sender & Reply-To */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-gray-800 block mb-1 flex items-center justify-between">
                      <span>Dari (Sender Email):</span>
                      <span className="text-[10px] text-gray-500 font-normal">Contoh: nama@domain.com</span>
                    </label>
                    <input
                      type="text"
                      placeholder="contoh: Bank Mandiri <security@mandiri-verify-portal.tk>"
                      value={sender}
                      onChange={(e) => setSender(e.target.value)}
                      className="xp-input w-full p-1.5"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-gray-800 block mb-1 flex items-center justify-between">
                      <span>Balasan (Reply-To):</span>
                      <span className="text-[10px] text-gray-500 font-normal">Opsional</span>
                    </label>
                    <input
                      type="text"
                      placeholder="contoh: hacker-collect@yopmail.com"
                      value={replyTo}
                      onChange={(e) => setReplyTo(e.target.value)}
                      className="xp-input w-full p-1.5"
                    />
                  </div>
                </div>

                {/* Row 2: Subject */}
                <div>
                  <label className="font-semibold text-gray-800 block mb-1">
                    Subjek Email:
                  </label>
                  <input
                    type="text"
                    placeholder="contoh: URGENT: Akun Anda Akan Diblokir Dalam 24 Jam"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="xp-input w-full p-1.5 font-medium"
                  />
                </div>

                {/* Row 3: Body Content */}
                <div>
                  <label className="font-semibold text-gray-800 block mb-1 flex items-center justify-between">
                    <span>Isi Pesan Email:</span>
                    <span className="text-[10px] text-gray-500 font-normal">Teks email lengkap</span>
                  </label>
                  <textarea
                    rows={6}
                    placeholder="Tempelkan isi lengkap pesan email di sini..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="xp-input w-full p-2 leading-relaxed resize-y"
                  />
                </div>

                {/* Row 4: Links & Attachments */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-gray-800 block mb-1 flex items-center gap-1">
                      <Link2 className="w-3.5 h-3.5 text-blue-600" />
                      <span>Tautan / URL Terdeteksi:</span>
                    </label>
                    <textarea
                      rows={2}
                      placeholder="https://link-mencurigakan.online/login (satu URL per baris)"
                      value={linksText}
                      onChange={(e) => setLinksText(e.target.value)}
                      className="xp-input w-full p-1.5 font-mono text-[11px] resize-none"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-gray-800 block mb-1 flex items-center gap-1">
                      <Paperclip className="w-3.5 h-3.5 text-orange-600" />
                      <span>Nama Lampiran File (Attachments):</span>
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Invoice_892.pdf.exe, Document.iso (pisahkan dengan koma)"
                      value={attachmentsText}
                      onChange={(e) => setAttachmentsText(e.target.value)}
                      className="xp-input w-full p-1.5 font-mono text-[11px] resize-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Raw Email Mode */}
            {inputMode === 'raw' && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-gray-700">
                  <label className="font-semibold">
                    Tempelkan Pesan Email Mentah (Headers + Body):
                  </label>
                  <span className="text-[11px] text-gray-500">
                    Sistem otomatis mengekstrak From, Subject, URL & Lampiran.
                  </span>
                </div>
                <textarea
                  rows={12}
                  placeholder={`From: alert@suspicious-bank.com\nReply-To: unknown@mail.com\nSubject: Urgent Notification\n\nIsi email di sini...`}
                  value={rawEmail}
                  onChange={(e) => setRawEmail(e.target.value)}
                  className="xp-input w-full p-2 font-mono text-[11px] leading-relaxed resize-y"
                />
              </div>
            )}

            {/* Primary Action Button */}
            <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-gray-200">
              <div className="text-[11px] text-gray-600 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-blue-600" />
                <span>
                  Hasil pemeriksaan akan otomatis dicatat ke dalam <strong>Event Viewer Log</strong>.
                </span>
              </div>

              <button
                type="button"
                disabled={isScanning}
                onClick={handleScan}
                className="xp-btn xp-btn-primary px-5 py-1.5 flex items-center gap-2 font-bold text-sm text-[#002eab] disabled:opacity-50 ml-auto"
              >
                <Send className="w-4 h-4 text-emerald-700" />
                <span>{isScanning ? 'Memproses Audit...' : 'Periksa Email Sekarang'}</span>
              </button>
            </div>

            {/* Scanning Progress Bar */}
            {isScanning && <XpProgressBar label={scanStep} />}

            {/* Results Display */}
            {result && !isScanning && (
              <div className="mt-2 pt-2 border-t-2 border-[#7f9db9]">
                <XpResultCard result={result} />
              </div>
            )}
          </main>
        </div>

        {/* Windows XP Status Bar */}
        <div className="bg-[#ece9d8] border-t border-[#9c9a91] px-2 py-1 flex items-center justify-between text-[11px] text-gray-700 select-none">
          <div className="flex items-center gap-2">
            <span>Status:</span>
            <span className="font-semibold text-gray-900">
              {isScanning ? 'Menganalisis email & mencatat log...' : result ? 'Pemeriksaan selesai & tercatat di audit' : 'Siap'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline">Zona Keamanan:</span>
            <span className="font-bold text-blue-900">Restricted / Protected Mode</span>
          </div>
        </div>
      </div>

      {/* Retro Windows XP Taskbar */}
      <XpTaskbar
        onOpenOptions={() => setIsOptionsOpen(true)}
        onOpenLogs={() => setIsEventViewerOpen(true)}
        onSelectSample={handleSelectSample}
        isSoundEnabled={isSoundEnabled}
        onToggleSound={handleToggleSound}
      />
    </div>
  );
}
