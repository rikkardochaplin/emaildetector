'use client';

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Volume2, 
  VolumeX, 
  Wifi, 
  Settings, 
  Mail, 
  Power, 
  FileText,
  UserCheck,
  History
} from 'lucide-react';
import { sound } from '@/lib/sound';

interface XpTaskbarProps {
  onOpenOptions: () => void;
  onOpenLogs: () => void;
  onSelectSample: (id: string) => void;
  isSoundEnabled: boolean;
  onToggleSound: () => void;
}

export const XpTaskbar: React.FC<XpTaskbarProps> = ({
  onOpenOptions,
  onOpenLogs,
  onSelectSample,
  isSoundEnabled,
  onToggleSound
}) => {
  const [startOpen, setStartOpen] = useState(false);
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleStart = () => {
    sound.playClick();
    setStartOpen(!startOpen);
  };

  return (
    <>
      {/* Start Menu Dropdown */}
      {startOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setStartOpen(false)}
          />
          <div className="fixed bottom-8 left-0 w-[calc(100vw-1rem)] sm:w-80 max-w-sm bg-white border-2 border-[#0055eb] rounded-tr-lg shadow-2xl z-50 overflow-hidden flex flex-col text-xs select-none">
            {/* Start Menu Header */}
            <div className="bg-gradient-to-r from-[#1c528f] via-[#2a68b2] to-[#4288d0] p-2.5 flex items-center gap-2.5 text-white shadow-sm">
              <div className="w-9 h-9 rounded-sm bg-white/20 border border-white/40 flex items-center justify-center font-bold text-base shadow-inner">
                <UserCheck className="w-5 h-5 text-yellow-300" />
              </div>
              <div>
                <span className="font-bold text-sm block drop-shadow">Pamerindo Security</span>
                <span className="text-[10px] text-blue-100">Administrator Console</span>
              </div>
            </div>

            {/* Menu Items */}
            <div className="p-2 flex flex-col gap-1 bg-[#ffffff]">
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenLogs();
                  setStartOpen(false);
                }}
                className="flex items-center gap-2.5 p-1.5 hover:bg-[#316ac5] hover:text-white rounded-xs text-left text-gray-800 bg-[#f4f2ff] border border-purple-200"
              >
                <History className="w-4 h-4 text-purple-700" />
                <div>
                  <span className="font-bold block text-purple-900">Event Viewer (Audit Logs)</span>
                  <span className="text-[10px] opacity-75">Pantau siapa saja yang memeriksa email</span>
                </div>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  onSelectSample('bca-phishing');
                  setStartOpen(false);
                }}
                className="flex items-center gap-2.5 p-1.5 hover:bg-[#316ac5] hover:text-white rounded-xs text-left text-gray-800"
              >
                <Mail className="w-4 h-4 text-red-600" />
                <div>
                  <span className="font-bold block">Uji Phishing BCA</span>
                  <span className="text-[10px] opacity-75">Simulasi email palsu perbankan</span>
                </div>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  onSelectSample('dhl-malware');
                  setStartOpen(false);
                }}
                className="flex items-center gap-2.5 p-1.5 hover:bg-[#316ac5] hover:text-white rounded-xs text-left text-gray-800"
              >
                <FileText className="w-4 h-4 text-orange-600" />
                <div>
                  <span className="font-bold block">Uji Malware Lampiran</span>
                  <span className="text-[10px] opacity-75">Simulasi berkas .pdf.exe berbahaya</span>
                </div>
              </button>

              <div className="border-t border-gray-200 my-1" />

              <button
                onClick={() => {
                  sound.playClick();
                  onOpenOptions();
                  setStartOpen(false);
                }}
                className="flex items-center gap-2.5 p-1.5 hover:bg-[#316ac5] hover:text-white rounded-xs text-left text-gray-800"
              >
                <Settings className="w-4 h-4 text-blue-700" />
                <div>
                  <span className="font-bold block">Pengaturan AI & Model</span>
                  <span className="text-[10px] opacity-75">Konfigurasi Gemini / Local Heuristics</span>
                </div>
              </button>
            </div>

            {/* Start Menu Footer */}
            <div className="bg-[#d3e5fa] p-2 border-t border-[#b5c7ed] flex items-center justify-between">
              <button
                onClick={() => {
                  sound.playNotification();
                  alert('Sistem XP MailShield tetap siap siaga menjaga keamanan email Anda!');
                  setStartOpen(false);
                }}
                className="xp-btn px-2.5 py-1 flex items-center gap-1 font-semibold text-[11px] text-gray-800"
              >
                <Shield className="w-3.5 h-3.5 text-blue-700" />
                <span>Log Off</span>
              </button>

              <button
                onClick={() => {
                  sound.playError();
                  alert('Windows XP tidak dapat dimatikan: Proteksi Email masih berjalan aktif!');
                  setStartOpen(false);
                }}
                className="xp-btn px-2.5 py-1 flex items-center gap-1 font-semibold text-[11px] text-red-700"
              >
                <Power className="w-3.5 h-3.5 text-red-600" />
                <span>Turn Off</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Main Taskbar Bar */}
      <footer className="xp-taskbar fixed bottom-0 left-0 right-0 h-8 flex items-center justify-between px-1 z-40 select-none">
        {/* Left: Start Button & Active Window Task */}
        <div className="flex items-center gap-1.5 h-full">
          {/* Authentic XP Start Button */}
          <button
            type="button"
            onClick={toggleStart}
            className={`xp-start-btn h-7 px-2.5 flex items-center gap-1.5 font-bold italic text-white text-xs ${
              startOpen ? 'brightness-90 shadow-inner' : ''
            }`}
          >
            <div className="grid grid-cols-2 gap-0.5 w-3.5 h-3.5 shrink-0">
              <span className="bg-[#e73827] rounded-tl-xs" />
              <span className="bg-[#78b725] rounded-tr-xs" />
              <span className="bg-[#00a4ef] rounded-bl-xs" />
              <span className="bg-[#ffb900] rounded-br-xs" />
            </div>
            <span className="tracking-wide text-shadow">start</span>
          </button>

          {/* Active Window Button */}
          <div className="h-6 px-2.5 bg-gradient-to-b from-[#1b5fc9] to-[#0c3c8c] border border-[#002eab] rounded-xs shadow-inner flex items-center gap-1.5 text-white text-[11px] font-semibold max-w-[160px] sm:max-w-xs truncate">
            <Shield className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
            <span className="truncate">XP MailShield Pro</span>
          </div>

          {/* Event Logs Quick Pill */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenLogs();
            }}
            className="h-6 px-2 bg-gradient-to-b from-[#4a2e8c] to-[#2e1a5e] border border-[#6b47c2] rounded-xs shadow-inner hidden md:flex items-center gap-1 text-purple-200 text-[10px] font-semibold hover:brightness-110"
          >
            <History className="w-3 h-3 text-purple-300" />
            <span>Audit Logs</span>
          </button>
        </div>

        {/* Right: System Tray & Clock */}
        <div className="h-6 px-2 bg-gradient-to-b from-[#0b5bb5] to-[#124285] border-l border-[#2e7dd9] rounded-xs flex items-center gap-2 text-white text-[11px] shrink-0 shadow-inner">
          <span title="Perlindungan Realtime Aktif" className="hidden xs:flex items-center">
            <Shield className="w-3.5 h-3.5 text-emerald-300" />
          </span>
          
          <button
            onClick={() => {
              onToggleSound();
              sound.playClick();
            }}
            title={isSoundEnabled ? 'Mute Suara' : 'Aktifkan Suara'}
            className="hover:opacity-80"
          >
            {isSoundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-blue-200" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-red-300" />
            )}
          </button>

          <span title="Koneksi Internet Aman" className="hidden sm:flex items-center">
            <Wifi className="w-3.5 h-3.5 text-blue-200" />
          </span>

          <span className="font-mono text-white text-[11px] tracking-tight ml-1 font-semibold">
            {time || '12:00'}
          </span>
        </div>
      </footer>
    </>
  );
};
