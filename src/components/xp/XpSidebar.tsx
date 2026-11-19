'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  FileSearch, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Cpu, 
  Lock, 
  ExternalLink,
  History,
  FolderOpen
} from 'lucide-react';
import { sound } from '@/lib/sound';

interface XpSidebarProps {
  onSelectSample: (id: string) => void;
  onOpenOptions: () => void;
  onOpenLogs: () => void;
  currentEngine: string;
}

export const XpSidebar: React.FC<XpSidebarProps> = ({
  onSelectSample,
  onOpenOptions,
  onOpenLogs,
  currentEngine
}) => {
  // On mobile, keep sidebar collapsed by default so user sees form immediately
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [tasksOpen, setTasksOpen] = useState(true);
  const [tipsOpen, setTipsOpen] = useState(true);
  const [statusOpen, setStatusOpen] = useState(true);

  return (
    <aside className="w-full md:w-56 bg-[#7a96df] p-2 flex flex-col gap-2 shrink-0 select-none text-xs">
      {/* Mobile Toggle Bar */}
      <div className="md:hidden">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setMobileExpanded(!mobileExpanded);
          }}
          className="w-full bg-gradient-to-r from-[#1c528f] to-[#3a75db] px-3 py-1.5 flex items-center justify-between text-white font-bold rounded-xs shadow-sm"
        >
          <span className="flex items-center gap-1.5">
            <FolderOpen className="w-3.5 h-3.5 text-yellow-300" />
            <span>Panel Navigasi & Tugas ({mobileExpanded ? 'Tutup' : 'Buka'})</span>
          </span>
          {mobileExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Sidebar Content (Always visible on desktop, toggleable on mobile) */}
      <div className={`${mobileExpanded ? 'flex' : 'hidden'} md:flex flex-col gap-2`}>
        {/* Box 1: Email Tasks */}
        <div className="bg-white rounded-t-sm shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setTasksOpen(!tasksOpen);
            }}
            className="w-full bg-gradient-to-r from-[#215dc6] to-[#3a75db] px-2.5 py-1.5 flex items-center justify-between text-white font-bold"
          >
            <span className="flex items-center gap-1.5 drop-shadow-sm">
              <FileSearch className="w-3.5 h-3.5 text-yellow-300" />
              Tugas Email
            </span>
            {tasksOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {tasksOpen && (
            <div className="p-2.5 bg-[#d6dff7] flex flex-col gap-1.5 text-[#002eab]">
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenLogs();
                }}
                className="text-left font-bold text-purple-900 hover:underline flex items-center gap-1.5 pb-1 border-b border-[#b5c7ed]"
              >
                <History className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                <span>Buka Event Viewer (Log)</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  onSelectSample('bca-phishing');
                }}
                className="text-left hover:underline flex items-center gap-1.5 pt-0.5"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span>Simulasi Phishing BCA</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  onSelectSample('dhl-malware');
                }}
                className="text-left hover:underline flex items-center gap-1.5"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span>Simulasi Malware DHL</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  onSelectSample('ceo-whaling');
                }}
                className="text-left hover:underline flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                <span>Simulasi CEO Transfer</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  onSelectSample('pamerindo-legit');
                }}
                className="text-left hover:underline flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Contoh Email Resmi</span>
              </button>
            </div>
          )}
        </div>

        {/* Box 2: Security Center Status */}
        <div className="bg-white rounded-t-sm shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setStatusOpen(!statusOpen);
            }}
            className="w-full bg-gradient-to-r from-[#215dc6] to-[#3a75db] px-2.5 py-1.5 flex items-center justify-between text-white font-bold"
          >
            <span className="flex items-center gap-1.5 drop-shadow-sm">
              <Cpu className="w-3.5 h-3.5 text-emerald-300" />
              Security Center
            </span>
            {statusOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {statusOpen && (
            <div className="p-2.5 bg-[#d6dff7] text-[11px] flex flex-col gap-1 text-gray-800">
              <div className="flex justify-between items-center py-0.5 border-b border-[#b5c7ed]">
                <span className="text-gray-600">Perlindungan:</span>
                <span className="font-bold text-emerald-700">AKTIF</span>
              </div>
              <div className="flex justify-between items-center py-0.5 border-b border-[#b5c7ed]">
                <span className="text-gray-600">Audit Logging:</span>
                <span className="font-bold text-purple-800">RECORDING</span>
              </div>
              <div className="flex justify-between items-center py-0.5 border-b border-[#b5c7ed]">
                <span className="text-gray-600">Engine AI:</span>
                <span className="font-semibold text-blue-900 truncate max-w-[90px]" title={currentEngine}>
                  {currentEngine}
                </span>
              </div>
              <button
                onClick={onOpenOptions}
                className="mt-1 text-[#002eab] hover:underline flex items-center gap-1 font-semibold"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Ganti Konfigurasi AI</span>
              </button>
            </div>
          )}
        </div>

        {/* Box 3: Quick Tips */}
        <div className="bg-white rounded-t-sm shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setTipsOpen(!tipsOpen);
            }}
            className="w-full bg-gradient-to-r from-[#215dc6] to-[#3a75db] px-2.5 py-1.5 flex items-center justify-between text-white font-bold"
          >
            <span className="flex items-center gap-1.5 drop-shadow-sm">
              <HelpCircle className="w-3.5 h-3.5 text-yellow-300" />
              Tips Deteksi Cepat
            </span>
            {tipsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {tipsOpen && (
            <div className="p-2.5 bg-[#d6dff7] text-[11px] leading-relaxed text-gray-700 flex flex-col gap-1.5">
              <p>
                🔍 <strong className="text-gray-900">Domain Pengirim:</strong> Selalu cek alamat asli sesudah tanda @.
              </p>
              <p>
                ⏰ <strong className="text-gray-900">Urgensi Palsu:</strong> Ancaman &quot;blokir 24 jam&quot; adalah taktik teror psikologis.
              </p>
              <p>
                📎 <strong className="text-gray-900">Lampiran .exe / .iso:</strong> Perusahaan resmi tidak pernah kirim file program eksekusi.
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
