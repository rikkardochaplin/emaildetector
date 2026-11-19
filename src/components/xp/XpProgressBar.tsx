'use client';

import React from 'react';

interface XpProgressBarProps {
  label?: string;
}

export const XpProgressBar: React.FC<XpProgressBarProps> = ({
  label = 'Sedang menganalisis struktur header, domain, dan konten AI...'
}) => {
  return (
    <div className="p-3 bg-[#fbfbf8] border border-[#7f9db9] rounded-xs shadow-inner flex flex-col gap-2">
      <div className="flex items-center justify-between text-xs text-gray-700 font-semibold">
        <span>{label}</span>
        <span className="text-blue-700 animate-pulse">Memproses...</span>
      </div>
      <div className="xp-progress-bar-track">
        <div className="xp-progress-chunk" />
      </div>
    </div>
  );
};
