'use client';

import React, { useState } from 'react';
import { EmailAnalysisResult, ThreatFactor } from '@/types/email';
import { XpSecurityBadge } from './XpSecurityBadge';
import { 
  AlertCircle, 
  CheckCircle2, 
  HelpCircle, 
  Copy, 
  Check, 
  Printer, 
  ShieldAlert, 
  Flame, 
  Link2, 
  FileCode,
  Crosshair
} from 'lucide-react';
import { sound } from '@/lib/sound';

interface XpResultCardProps {
  result: EmailAnalysisResult;
}

export const XpResultCard: React.FC<XpResultCardProps> = ({ result }) => {
  const [copied, setCopied] = useState(false);

  const getCategoryIcon = (category: ThreatFactor['category']) => {
    switch (category) {
      case 'spoofing':
        return <ShieldAlert className="w-3.5 h-3.5 text-red-600" />;
      case 'urgency':
      case 'social_engineering':
        return <Flame className="w-3.5 h-3.5 text-orange-600" />;
      case 'links':
        return <Link2 className="w-3.5 h-3.5 text-blue-600" />;
      case 'malware':
        return <FileCode className="w-3.5 h-3.5 text-purple-600" />;
      default:
        return <AlertCircle className="w-3.5 h-3.5 text-gray-600" />;
    }
  };

  const getSeverityBadge = (severity: ThreatFactor['severity']) => {
    switch (severity) {
      case 'critical':
        return <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.2 rounded-xs font-bold uppercase">Kritis</span>;
      case 'high':
        return <span className="text-[10px] bg-orange-600 text-white px-1.5 py-0.2 rounded-xs font-bold uppercase">Tinggi</span>;
      case 'medium':
        return <span className="text-[10px] bg-yellow-500 text-black px-1.5 py-0.2 rounded-xs font-bold uppercase">Sedang</span>;
      case 'low':
      default:
        return <span className="text-[10px] bg-blue-500 text-white px-1.5 py-0.2 rounded-xs font-bold uppercase">Rendah</span>;
    }
  };

  const copyReport = () => {
    sound.playClick();
    const reportText = `[LAPORAN KEAMANAN EMAIL - DETECTORLANTRA]
Status: ${result.threatLevel.toUpperCase()} (Skor: ${result.threatScore}/100)
Waktu: ${new Date(result.timestamp).toLocaleString('id-ID')}
Engine: ${result.analyzedWith}

RINGKASAN:
${result.summary}

NIAT PENYERANG:
${result.attackerIntent}

FAKTOR ANCAMAN:
${result.threatFactors.map((f, i) => `${i + 1}. [${f.severity.toUpperCase()}] ${f.title}\n   ${f.description}${f.evidence ? `\n   Bukti: ${f.evidence}` : ''}`).join('\n\n')}

REKOMENDASI:
${result.recommendations.map(r => `- ${r}`).join('\n')}
`;
    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-3 select-text text-xs">
      {/* 1. Big Security Center Badge */}
      <XpSecurityBadge
        threatLevel={result.threatLevel}
        threatScore={result.threatScore}
      />

      {/* 2. Executive Summary & Attacker Intent */}
      <div className="xp-groupbox bg-[#ffffff]">
        <span className="xp-groupbox-legend flex items-center gap-1">
          <Crosshair className="w-3.5 h-3.5 text-blue-700" />
          Ringkasan & Analisis Niat Penyerang (AI Insight)
        </span>
        <div className="mt-1 flex flex-col gap-2">
          <p className="text-gray-800 leading-relaxed font-medium">
            {result.summary}
          </p>
          <div className="p-2 bg-[#f0f4fc] border-l-3 border-[#288eff] text-gray-800 rounded-r-xs">
            <strong className="text-[#002eab] block mb-0.5">🎯 Apa yang penyerang coba lakukan?</strong>
            <p className="leading-relaxed">{result.attackerIntent}</p>
          </div>
        </div>
      </div>

      {/* 3. Detailed Threat Factors */}
      {result.threatFactors && result.threatFactors.length > 0 && (
        <div className="xp-groupbox bg-[#ffffff]">
          <span className="xp-groupbox-legend flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
            Temuan Indikator Ancaman ({result.threatFactors.length} Anomali Terdeteksi)
          </span>

          <div className="mt-1.5 flex flex-col gap-2">
            {result.threatFactors.map((factor, index) => (
              <div
                key={index}
                className="p-2.5 bg-[#fcfcfb] border border-[#d8d6c8] rounded-xs flex flex-col gap-1 hover:border-[#7f9db9] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 font-bold text-gray-900">
                    {getCategoryIcon(factor.category)}
                    <span>{factor.title}</span>
                  </div>
                  {getSeverityBadge(factor.severity)}
                </div>

                <p className="text-gray-700 leading-relaxed pl-5">
                  {factor.description}
                </p>

                {factor.evidence && (
                  <div className="ml-5 mt-0.5 p-1 bg-[#f1f1eb] font-mono text-[10px] text-gray-800 border border-gray-300 rounded-xs break-all">
                    <strong className="text-gray-500">Bukti: </strong>{factor.evidence}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Technical Details Grid */}
      <div className="xp-groupbox bg-[#ffffff]">
        <span className="xp-groupbox-legend flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-gray-700" />
          Pemeriksaan Teknis Rinci
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
          <div className="p-2 bg-[#f8f7f0] border border-[#e2e0d2] rounded-xs">
            <span className="text-[11px] text-gray-500 font-semibold block">Otentisitas Pengirim</span>
            <span className="font-semibold text-gray-900 block mt-0.5">
              {result.technicalDetails.senderAuthenticity}
            </span>
          </div>

          <div className="p-2 bg-[#f8f7f0] border border-[#e2e0d2] rounded-xs">
            <span className="text-[11px] text-gray-500 font-semibold block">Validasi Domain</span>
            <span className="font-semibold text-gray-900 block mt-0.5">
              {result.technicalDetails.domainCheck}
            </span>
          </div>

          <div className="p-2 bg-[#f8f7f0] border border-[#e2e0d2] rounded-xs">
            <span className="text-[11px] text-gray-500 font-semibold block">Keamanan Tautan URL</span>
            <span className="font-semibold text-gray-900 block mt-0.5">
              {result.technicalDetails.linkSafety}
            </span>
          </div>

          <div className="p-2 bg-[#f8f7f0] border border-[#e2e0d2] rounded-xs">
            <span className="text-[11px] text-gray-500 font-semibold block">Risiko Berkas Lampiran</span>
            <span className="font-semibold text-gray-900 block mt-0.5">
              {result.technicalDetails.attachmentRisk}
            </span>
          </div>
        </div>
      </div>

      {/* 5. Safe Action Plan Checklist */}
      <div className="xp-groupbox bg-[#ffffff]">
        <span className="xp-groupbox-legend flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Rekomendasi Tindakan Aman
        </span>

        <ul className="mt-1 flex flex-col gap-1.5">
          {result.recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-2 text-gray-800">
              <span className="text-emerald-600 font-bold">✔</span>
              <span className="leading-relaxed">{rec}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer bar with Action buttons */}
      <div className="flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-[#d8d6c8] text-[11px] text-gray-600">
        <div>
          <span>Dianalisis oleh: <strong>{result.analyzedWith}</strong></span>
          <span className="mx-1.5">•</span>
          <span>{new Date(result.timestamp).toLocaleTimeString('id-ID')}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={copyReport}
            className="xp-btn px-2.5 py-1 flex items-center gap-1 font-semibold text-blue-900"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-gray-600" />}
            <span>{copied ? 'Tersalin!' : 'Salin Laporan'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="xp-btn px-2.5 py-1 flex items-center gap-1 font-semibold text-gray-800"
          >
            <Printer className="w-3.5 h-3.5 text-gray-600" />
            <span>Cetak</span>
          </button>
        </div>
      </div>
    </div>
  );
};
