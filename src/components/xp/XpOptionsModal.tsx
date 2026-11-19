'use client';

import React, { useState } from 'react';
import { ApiConfig } from '@/types/email';
import { Sparkles, Key, Check, Info, X } from 'lucide-react';
import { sound } from '@/lib/sound';

interface XpOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ApiConfig;
  onSaveConfig: (newConfig: ApiConfig) => void;
}

export const XpOptionsModal: React.FC<XpOptionsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'ai' | 'about'>('ai');
  const [provider, setProvider] = useState<'gemini' | 'local'>(
    config.provider === 'gemini' ? 'gemini' : 'local'
  );
  const [apiKey, setApiKey] = useState(config.apiKey || '');
  const [savedAlert, setSavedAlert] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    sound.playClick();
    onSaveConfig({
      provider,
      apiKey: apiKey.trim()
    });
    setSavedAlert(true);
    setTimeout(() => {
      setSavedAlert(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-3 select-none">
      <div className="xp-window w-full max-w-md bg-[#ece9d8] shadow-2xl overflow-hidden border-2 border-[#0055eb] rounded-t-md">
        {/* Title Bar */}
        <div className="xp-titlebar h-7 px-2 flex items-center justify-between text-xs font-bold text-white">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            Opsi & Pengaturan AI Engine
          </span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-4 h-4 bg-red-600 border border-white text-white flex items-center justify-center rounded-xs text-[10px] hover:brightness-110"
          >
            <X className="w-2.5 h-2.5 stroke-[3]" />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="px-3 pt-2 flex items-end gap-1 border-b border-[#9c9a91] text-xs">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab('ai');
            }}
            className={`px-3 py-1 rounded-t-xs border-t border-l border-r ${
              activeTab === 'ai'
                ? 'bg-[#ffffff] font-bold border-[#7f9db9] translate-y-[1px] shadow-sm'
                : 'bg-[#d8d4c5] border-[#9c9a91] text-gray-700'
            }`}
          >
            AI Engine
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab('general');
            }}
            className={`px-3 py-1 rounded-t-xs border-t border-l border-r ${
              activeTab === 'general'
                ? 'bg-[#ffffff] font-bold border-[#7f9db9] translate-y-[1px] shadow-sm'
                : 'bg-[#d8d4c5] border-[#9c9a91] text-gray-700'
            }`}
          >
            Umum
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab('about');
            }}
            className={`px-3 py-1 rounded-t-xs border-t border-l border-r ${
              activeTab === 'about'
                ? 'bg-[#ffffff] font-bold border-[#7f9db9] translate-y-[1px] shadow-sm'
                : 'bg-[#d8d4c5] border-[#9c9a91] text-gray-700'
            }`}
          >
            Tentang
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-3 bg-white border-l border-r border-b border-[#7f9db9] text-xs min-h-[220px]">
          {activeTab === 'ai' && (
            <div className="flex flex-col gap-3">
              <div className="text-gray-700 leading-relaxed">
                Pilih mesin analisis yang ingin digunakan untuk memeriksa email phishing dan malware:
              </div>

              {/* Radio Engine 1: Built-in */}
              <label className="flex items-start gap-2 p-2 rounded-xs border border-gray-200 bg-[#f9f9f6] cursor-pointer hover:border-blue-400">
                <input
                  type="radio"
                  name="provider"
                  value="local"
                  checked={provider === 'local'}
                  onChange={() => setProvider('local')}
                  className="mt-0.5"
                />
                <div>
                  <span className="font-bold text-gray-900 block">
                    Built-in Smart Heuristic Engine v2.6 (Rekomendasi Cepat)
                  </span>
                  <span className="text-gray-600 text-[11px] block mt-0.5">
                    100% instan, tanpa kuota/koneksi API eksternal, mendeteksi phishing bank Indonesia (BCA, Mandiri, BRI), spoofing domain, urgensi palsu, dan malware payload (.exe, .iso, .apk).
                  </span>
                </div>
              </label>

              {/* Radio Engine 2: Gemini AI */}
              <label className="flex items-start gap-2 p-2 rounded-xs border border-gray-200 bg-[#f9f9f6] cursor-pointer hover:border-blue-400">
                <input
                  type="radio"
                  name="provider"
                  value="gemini"
                  checked={provider === 'gemini'}
                  onChange={() => setProvider('gemini')}
                  className="mt-0.5"
                />
                <div className="w-full">
                  <span className="font-bold text-gray-900 block flex items-center justify-between">
                    <span>Google Gemini 2.5 Flash AI</span>
                    <span className="text-[10px] text-blue-700 font-semibold bg-blue-100 px-1.5 rounded-xs">Cloud AI</span>
                  </span>
                  <span className="text-gray-600 text-[11px] block mt-0.5 mb-1.5">
                    Menggunakan model LLM Gemini untuk penalaran siber tingkat lanjut & analisis niat manipulasi bahasa alami.
                  </span>

                  {provider === 'gemini' && (
                    <div className="mt-2 pt-2 border-t border-gray-200 flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-gray-700 flex items-center gap-1">
                        <Key className="w-3 h-3 text-amber-600" />
                        Gemini API Key (Opsional jika sudah diset di Vercel/ENV):
                      </label>
                      <input
                        type="password"
                        placeholder="AIzaSy..."
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        className="xp-input w-full p-1.5 font-mono text-xs"
                      />
                      <span className="text-[10px] text-gray-500">
                        Kunci API disimpan hanya di browser lokal Anda (localStorage) secara aman.
                      </span>
                    </div>
                  )}
                </div>
              </label>
            </div>
          )}

          {activeTab === 'general' && (
            <div className="flex flex-col gap-2.5 text-gray-700">
              <div className="p-2 bg-[#f0f4fc] border border-[#b5c7ed] rounded-xs text-[11px]">
                <strong className="text-blue-900 block mb-1">Informasi Aplikasi:</strong>
                Dirancang khusus untuk tim operasional dan pengguna korporat Pamerindo guna memfilter ancaman email sebelum terjadi kompromi keamanan data.
              </div>

              <div className="xp-groupbox bg-[#ffffff]">
                <span className="xp-groupbox-legend">Fitur Terintegrasi</span>
                <ul className="list-disc pl-4 mt-1 flex flex-col gap-1 text-[11px]">
                  <li>Otomatis ekstraksi URL dan lampiran ganda</li>
                  <li>Inspeksi spoofing SPF/DKIM & header Reply-To</li>
                  <li>Dukungan paste EML mentah / RFC822 header</li>
                  <li>Antarmuka retro responsif Windows XP Luna Blue</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="flex flex-col items-center text-center gap-2 py-2">
              <div className="w-12 h-12 bg-blue-600 rounded-sm flex items-center justify-center text-white font-bold text-xl shadow-md border-2 border-white">
                XP
              </div>
              <div>
                <h4 className="font-bold text-sm text-gray-900">XP MailShield Pro 2006</h4>
                <p className="text-[11px] text-gray-600">AI Phishing & Threat Analyzer Edition</p>
                <p className="text-[10px] text-gray-400 mt-1">Versi 2.6.4 (Build 2600.xpsp_sp3_gdr)</p>
              </div>
              <p className="text-[11px] text-gray-700 max-w-xs mt-2 border-t border-gray-200 pt-2">
                Didedikasikan untuk menjaga keamanan email dengan sentuhan nostalgia klasik era keemasan komputasi.
              </p>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="p-2.5 bg-[#ece9d8] flex items-center justify-between">
          <div>
            {savedAlert && (
              <span className="text-emerald-700 font-bold text-xs flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Tersimpan!
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="xp-btn xp-btn-primary px-4 py-1 text-xs font-bold text-blue-900"
            >
              OK
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="xp-btn px-4 py-1 text-xs text-gray-800"
            >
              Batal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
