'use client';

import React from 'react';
import { 
  ShieldCheck, 
  Trash2, 
  Settings, 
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
    <div className="bg-[#ece9d8] border-b border-[#9c9a91] px-2 py-1.5 flex flex-wrap items-center gap-1 text-xs select-none">
      {/* Primary Scan Button */}
      <button
        type="button"
        disabled={isScanning}
        onClick={() => {
          sound.playClick();
          onScan();
        }}
        className={`xp-btn xp-btn-primary px-3 py-1 flex items-center gap-1.5 font-bold text-[#002eab] disabled:opacity-50`}
      >
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>{isScanning ? 'Memeriksa...' : 'Periksa Email'}</span>
      </button>

      {/* Clear Button */}
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onClear();
        }}
        className="xp-btn px-2.5 py-1 flex items-center gap-1 text-gray-800"
        title="Bersihkan Semua Field"
      >
        <Trash2 className="w-3.5 h-3.5 text-red-500" />
        <span className="hidden sm:inline">Bersihkan</span>
      </button>

      <div className="h-5 w-[1px] bg-[#aca899] mx-1 hidden sm:block" />

      {/* Preset Quick Samples */}
      <div className="flex items-center gap-1">
        <span className="text-[11px] text-gray-600 font-semibold hidden md:inline flex items-center gap-1">
          <FileText className="w-3 h-3 text-blue-600" /> Contoh:
        </span>
        
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onSelectSample('bca-phishing');
          }}
          className="xp-btn px-2 py-1 text-[11px] text-red-700 font-medium"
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
          className="xp-btn px-2 py-1 text-[11px] text-orange-700 font-medium"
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
          className="xp-btn px-2 py-1 text-[11px] text-emerald-700 font-medium"
          title="Uji coba email normal/resmi Pamerindo"
        >
          ✅ Pamerindo Resmi
        </button>
      </div>

      <div className="h-5 w-[1px] bg-[#aca899] mx-1 ml-auto hidden sm:block" />

      {/* Event Viewer Logs Button */}
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onOpenLogs();
        }}
        className="xp-btn px-2.5 py-1 flex items-center gap-1 text-purple-900 font-semibold ml-auto sm:ml-0"
        title="Buka Catatan Audit Log Pengguna (Event Viewer)"
      >
        <History className="w-3.5 h-3.5 text-purple-700" />
        <span>Event Logs</span>
      </button>

      {/* AI Settings */}
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onOpenOptions();
        }}
        className="xp-btn px-2.5 py-1 flex items-center gap-1 text-blue-900"
        title="Konfigurasi AI Engine & API Key"
      >
        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
        <span className="hidden sm:inline">Pengaturan AI</span>
      </button>

      {/* Sound Toggle */}
      <button
        type="button"
        onClick={() => {
          onToggleSound();
          sound.playClick();
        }}
        className="xp-btn px-2 py-1 flex items-center justify-center text-gray-700"
        title={isSoundEnabled ? 'Matikan Suara Windows XP' : 'Nyalakan Suara Windows XP'}
      >
        {isSoundEnabled ? (
          <Volume2 className="w-3.5 h-3.5 text-blue-700" />
        ) : (
          <VolumeX className="w-3.5 h-3.5 text-gray-400" />
        )}
      </button>
    </div>
  );
};
