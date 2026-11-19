'use client';

import React from 'react';
import { 
  ShieldCheck, 
  Trash2, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  FileText,
  History
} from 'lucide-react';
import { sound } from '@/lib/sound';

interface XpToolbarProps {
  onScan: () => void;
  onClear: () => void;
  onSelectSample: (id: string) => void;
  onOpenOptions: () => void;
  onOpenLogs: () => void;
  isScanning: boolean;
  isSoundEnabled: boolean;
  onToggleSound: () => void;
}

export const XpToolbar: React.FC<XpToolbarProps> = ({
  onScan,
  onClear,
  onSelectSample,
  onOpenOptions,
  onOpenLogs,
  isScanning,
  isSoundEnabled,
  onToggleSound
}) => {
  return (
    <div className="bg-[#ece9d8] border-b border-[#9c9a91] px-2 py-1.5 flex flex-wrap items-center justify-between gap-1 text-xs select-none">
      {/* Primary Scan & Clear Group */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={isScanning}
          onClick={() => {
            sound.playClick();
            onScan();
          }}
          className="xp-btn xp-btn-primary px-3 py-1 min-h-[28px] flex items-center gap-1.5 font-bold text-[#002eab] disabled:opacity-50 touch-manipulation"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{isScanning ? 'Memeriksa...' : 'Periksa Email'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onClear();
          }}
          className="xp-btn px-2.5 py-1 min-h-[28px] flex items-center gap-1 text-gray-800 touch-manipulation"
          title="Bersihkan Semua Field"
        >
          <Trash2 className="w-3.5 h-3.5 text-red-500 shrink-0" />
          <span className="hidden sm:inline">Bersihkan</span>
        </button>
      </div>

      {/* Preset Quick Samples (Scrollable on small mobile) */}
      <div className="flex items-center gap-1 overflow-x-auto py-0.5 max-w-full no-scrollbar">
        <span className="text-[11px] text-gray-600 font-semibold hidden md:flex items-center gap-1 shrink-0">
          <FileText className="w-3 h-3 text-blue-600" /> Contoh:
        </span>
        
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onSelectSample('bca-phishing');
          }}
          className="xp-btn px-2 py-1 min-h-[28px] text-[11px] text-red-700 font-medium whitespace-nowrap shrink-0 touch-manipulation"
          title="Uji coba email phishing Bank BCA"
        >
          ⚠️ Phishing BCA
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onSelectSample('dhl-malware');
          }}
          className="xp-btn px-2 py-1 min-h-[28px] text-[11px] text-orange-700 font-medium whitespace-nowrap shrink-0 touch-manipulation"
          title="Uji coba email malware lampiran .exe"
        >
          📦 DHL Malware
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onSelectSample('pamerindo-legit');
          }}
          className="xp-btn px-2 py-1 min-h-[28px] text-[11px] text-emerald-700 font-medium whitespace-nowrap shrink-0 touch-manipulation"
          title="Uji coba email normal/resmi Pamerindo"
        >
          ✅ Pamerindo Resmi
        </button>
      </div>

      {/* Tools Group (Event Logs, Settings, Sound) */}
      <div className="flex items-center gap-1 ml-auto">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenLogs();
          }}
          className="xp-btn px-2.5 py-1 min-h-[28px] flex items-center gap-1 text-purple-900 font-semibold touch-manipulation"
          title="Buka Catatan Audit Log Pengguna (Event Viewer)"
        >
          <History className="w-3.5 h-3.5 text-purple-700 shrink-0" />
          <span className="hidden xs:inline">Event Logs</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenOptions();
          }}
          className="xp-btn px-2.5 py-1 min-h-[28px] flex items-center gap-1 text-blue-900 touch-manipulation"
          title="Konfigurasi AI Engine & API Key"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span className="hidden sm:inline">Pengaturan AI</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onToggleSound();
            sound.playClick();
          }}
          className="xp-btn px-2 py-1 min-h-[28px] flex items-center justify-center text-gray-700 touch-manipulation"
          title={isSoundEnabled ? 'Matikan Suara Windows XP' : 'Nyalakan Suara Windows XP'}
        >
          {isSoundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-blue-700" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-gray-400" />
          )}
        </button>
      </div>
    </div>
  );
};
