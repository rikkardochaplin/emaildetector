'use client';

import React from 'react';
import { ThreatLevel } from '@/types/email';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

interface XpSecurityBadgeProps {
  threatLevel: ThreatLevel;
  threatScore: number;
}

export const XpSecurityBadge: React.FC<XpSecurityBadgeProps> = ({
  threatLevel,
  threatScore
}) => {
  const getBadgeConfig = () => {
    switch (threatLevel) {
      case 'dangerous':
        return {
          title: 'BAHAYA TINGGI: EMAIL PHISHING / MALWARE TERDETEKSI',
          subtitle: 'Jangan klik link atau unduh file apapun dari email ini!',
          borderColor: 'border-red-600',
          bgColor: 'bg-red-50',
          titleColor: 'text-red-700',
          scoreColor: 'text-red-700',
          icon: <ShieldAlert className="w-10 h-10 text-red-600 shrink-0" />,
          pillBg: 'bg-red-600 text-white'
        };
      case 'suspicious':
        return {
          title: 'PERINGATAN: EMAIL MENCURIGAKAN (POTENSI PENIPUAN)',
          subtitle: 'Terdapat anomali pengirim atau konten mendesak yang tidak wajar.',
          borderColor: 'border-amber-500',
          bgColor: 'bg-amber-50',
          titleColor: 'text-amber-800',
          scoreColor: 'text-amber-700',
          icon: <AlertTriangle className="w-10 h-10 text-amber-500 shrink-0" />,
          pillBg: 'bg-amber-500 text-white'
        };
      case 'safe':
      default:
        return {
          title: 'STATUS AMAN: TIDAK DITEMUKAN ANCAMAN SIGNIFIKAN',
          subtitle: 'Karakteristik email sesuai dengan korespondensi standar.',
          borderColor: 'border-emerald-600',
          bgColor: 'bg-emerald-50',
          titleColor: 'text-emerald-800',
          scoreColor: 'text-emerald-700',
          icon: <ShieldCheck className="w-10 h-10 text-emerald-600 shrink-0" />,
          pillBg: 'bg-emerald-600 text-white'
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <div
      className={`p-3 border-2 ${config.borderColor} ${config.bgColor} rounded-sm shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3`}
    >
      <div className="flex items-center gap-3">
        {config.icon}
        <div>
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-xs ${config.pillBg}`}>
              Level: {threatLevel}
            </span>
          </div>
          <h3 className={`font-bold text-sm sm:text-base mt-0.5 ${config.titleColor}`}>
            {config.title}
          </h3>
          <p className="text-xs text-gray-700 mt-0.5">{config.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-center shrink-0 bg-white px-3 py-1.5 border border-[#7f9db9] rounded-xs shadow-inner">
        <span className="text-[11px] text-gray-600 font-semibold">Skor Risiko:</span>
        <span className={`text-xl font-extrabold ${config.scoreColor}`}>
          {threatScore}<span className="text-xs font-normal text-gray-500">/100</span>
        </span>
      </div>
    </div>
  );
};
