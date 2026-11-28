'use client';

import React, { useState } from 'react';
import { sound } from '@/lib/sound';

interface XpMenuBarProps {
  onNewScan?: () => void;
  onOpenOptions?: () => void;
  onOpenLogs?: () => void;
  onOpenAbout?: () => void;
  onToggleSound?: () => void;
  isSoundEnabled?: boolean;
}

export const XpMenuBar: React.FC<XpMenuBarProps> = ({
  onNewScan,
  onOpenOptions,
  onOpenLogs,
  onOpenAbout,
  onToggleSound,
  isSoundEnabled = true
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const toggle = (menuName: string) => {
    sound.playClick();
    setOpenMenu(openMenu === menuName ? null : menuName);
  };

  const close = () => setOpenMenu(null);

  return (
    <div className="bg-[#ece9d8] border-b border-[#d4d0c8] px-1 py-0.5 flex items-center text-xs text-black select-none relative">
      {/* File */}
      <div className="relative">
        <button
          type="button"
          onClick={() => toggle('file')}
          className={`px-2 py-0.5 hover:bg-[#316ac5] hover:text-white rounded-xs ${
            openMenu === 'file' ? 'bg-[#316ac5] text-white' : ''
          }`}
        >
          <span className="underline">F</span>ile
        </button>
        {openMenu === 'file' && (
          <div
            className="absolute left-0 top-full mt-0.5 bg-[#ffffff] border border-[#7f9db9] shadow-md py-1 z-50 min-w-[160px] text-black"
            onClick={close}
          >
            <button
              onClick={onNewScan}
              className="w-full text-left px-4 py-1 hover:bg-[#316ac5] hover:text-white flex justify-between"
            >
              <span>Scan Baru</span>
              <span className="text-gray-400 text-[10px]">Ctrl+N</span>
            </button>
            <button
              onClick={onOpenLogs}
              className="w-full text-left px-4 py-1 hover:bg-[#316ac5] hover:text-white flex justify-between"
            >
              <span>Event Viewer Logs</span>
              <span className="text-gray-400 text-[10px]">Ctrl+L</span>
            </button>
            <div className="border-t border-gray-200 my-1" />
            <button
              onClick={() => window.print()}
              className="w-full text-left px-4 py-1 hover:bg-[#316ac5] hover:text-white flex justify-between"
            >
              <span>Cetak Laporan</span>
              <span className="text-gray-400 text-[10px]">Ctrl+P</span>
            </button>
          </div>
        )}
      </div>

      {/* Edit */}
      <div className="relative">
        <button
          type="button"
          onClick={() => toggle('edit')}
          className={`px-2 py-0.5 hover:bg-[#316ac5] hover:text-white rounded-xs ${
            openMenu === 'edit' ? 'bg-[#316ac5] text-white' : ''
          }`}
        >
          <span className="underline">E</span>dit
        </button>
        {openMenu === 'edit' && (
          <div
            className="absolute left-0 top-full mt-0.5 bg-[#ffffff] border border-[#7f9db9] shadow-md py-1 z-50 min-w-[150px] text-black"
            onClick={close}
          >
            <button
              onClick={onNewScan}
              className="w-full text-left px-4 py-1 hover:bg-[#316ac5] hover:text-white"
            >
              Bersihkan Form
            </button>
          </div>
        )}
      </div>

      {/* Tools */}
      <div className="relative">
        <button
          type="button"
          onClick={() => toggle('tools')}
          className={`px-2 py-0.5 hover:bg-[#316ac5] hover:text-white rounded-xs ${
            openMenu === 'tools' ? 'bg-[#316ac5] text-white' : ''
          }`}
        >
          <span className="underline">T</span>ools
        </button>
        {openMenu === 'tools' && (
          <div
            className="absolute left-0 top-full mt-0.5 bg-[#ffffff] border border-[#7f9db9] shadow-md py-1 z-50 min-w-[200px] text-black"
            onClick={close}
          >
            <button
              onClick={onOpenLogs}
              className="w-full text-left px-4 py-1 hover:bg-[#316ac5] hover:text-white flex justify-between"
            >
              <span>Event Viewer (Audit Logs)...</span>
            </button>
            <button
              onClick={onOpenOptions}
              className="w-full text-left px-4 py-1 hover:bg-[#316ac5] hover:text-white"
            >
              Konfigurasi AI Engine...
            </button>
            <div className="border-t border-gray-200 my-1" />
            <button
              onClick={onToggleSound}
              className="w-full text-left px-4 py-1 hover:bg-[#316ac5] hover:text-white flex justify-between"
            >
              <span>Efek Suara Retro</span>
              <span>{isSoundEnabled ? '✓' : ''}</span>
            </button>
          </div>
        )}
      </div>

      {/* Help */}
      <div className="relative">
        <button
          type="button"
          onClick={() => toggle('help')}
          className={`px-2 py-0.5 hover:bg-[#316ac5] hover:text-white rounded-xs ${
            openMenu === 'help' ? 'bg-[#316ac5] text-white' : ''
          }`}
        >
          <span className="underline">H</span>elp
        </button>
        {openMenu === 'help' && (
          <div
            className="absolute left-0 top-full mt-0.5 bg-[#ffffff] border border-[#7f9db9] shadow-md py-1 z-50 min-w-[160px] text-black"
            onClick={close}
          >
            <button
              onClick={onOpenAbout}
              className="w-full text-left px-4 py-1 hover:bg-[#316ac5] hover:text-white"
            >
              Tentang DetectorLantra...
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
