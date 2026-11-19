'use client';

import React from 'react';
import { ShieldAlert, Minus, Square, X } from 'lucide-react';
import { sound } from '@/lib/sound';

interface XpTitlebarProps {
  title: string;
  onMinimize?: () => void;
  onMaximize?: () => void;
  onClose?: () => void;
}

export const XpTitlebar: React.FC<XpTitlebarProps> = ({
  title,
  onMinimize,
  onMaximize,
  onClose
}) => {
  return (
    <div className="xp-titlebar h-8 px-2 flex items-center justify-between select-none rounded-t-md">
      {/* Title & Icon */}
      <div className="flex items-center gap-2 overflow-hidden mr-2">
        <div className="w-4 h-4 bg-[#002eab] rounded-sm flex items-center justify-center shadow-inner shrink-0">
          <ShieldAlert className="w-3.5 h-3.5 text-yellow-300" />
        </div>
        <span className="font-bold text-xs tracking-wide text-white truncate drop-shadow">
          <span className="hidden sm:inline">{title}</span>
          <span className="sm:hidden truncate">XP MailShield Pro 2006</span>
        </span>
      </div>

      {/* Control Buttons (Minimize, Maximize, Close) */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onMinimize?.();
          }}
          className="w-5 h-5 rounded-xs flex items-center justify-center bg-gradient-to-b from-[#3593ff] to-[#0055eb] border border-[#002eab] text-white hover:brightness-110 active:brightness-90 shadow-sm"
          title="Minimize"
        >
          <Minus className="w-2.5 h-2.5 stroke-[3]" />
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onMaximize?.();
          }}
          className="w-5 h-5 rounded-xs flex items-center justify-center bg-gradient-to-b from-[#3593ff] to-[#0055eb] border border-[#002eab] text-white hover:brightness-110 active:brightness-90 shadow-sm"
          title="Maximize"
        >
          <Square className="w-2.5 h-2.5 stroke-[2.5]" />
        </button>

        <button
          type="button"
          onClick={() => {
            sound.playError();
            onClose?.();
          }}
          className="w-5 h-5 rounded-xs flex items-center justify-center bg-gradient-to-b from-[#e85240] to-[#c21f00] border border-[#7a1200] text-white hover:brightness-110 active:brightness-90 shadow-sm ml-0.5"
          title="Close"
        >
          <X className="w-3 h-3 stroke-[3]" />
        </button>
      </div>
    </div>
  );
};
