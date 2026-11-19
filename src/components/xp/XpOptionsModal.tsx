'use client';

import React, { useState } from 'react';
import { ApiConfig } from '@/types/email';
import { Sparkles, Key, Check, X, AlertCircle, RotateCw, Cpu } from 'lucide-react';
import { sound } from '@/lib/sound';

interface XpOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ApiConfig;
  onSaveConfig: (newConfig: ApiConfig) => void;
  hasServerGemini?: boolean;
}

export const XpOptionsModal: React.FC<XpOptionsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  hasServerGemini = false
}) => {
  const [activeTab, setActiveTab] = useState<'ai' | 'general' | 'about'>('ai');
  const [provider, setProvider] = useState<'gemini' | 'local'>(
    config.apiKey || hasServerGemini ? 'gemini' : config.provider === 'gemini' ? 'gemini' : 'local'
  );
  const [apiKey, setApiKey] = useState(config.apiKey || '');
  const [selectedModel, setSelectedModel] = useState(config.customModel || '');
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [savedAlert, setSavedAlert] = useState(false);
  const [testingKey, setTestingKey] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const handleTestKey = async () => {
    if (!apiKey.trim() && !hasServerGemini) {
      sound.playError();
      setTestResult({ success: false, message: 'Masukkan API Key terlebih dahulu.' });
      return;
    }

    sound.playClick();
    setTestingKey(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/test-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: apiKey.trim() })
      });

      const data = await res.json();
      if (res.ok && data.valid) {
        sound.playScanSuccess();
        const models: string[] = data.supportedModels || [];
        setAvailableModels(models);
        const active = data.activeModel || models[0] || 'gemini-2.5-flash';
        setSelectedModel(active);
        setTestResult({
          success: true,
          message: data.message || `Koneksi Berhasil! Kunci aktif dan mendukung model: ${active}`
        });
        setProvider('gemini');
      } else {
        sound.playError();
        if (data.supportedModels && data.supportedModels.length > 0) {
          setAvailableModels(data.supportedModels);
        }
        setTestResult({
          success: false,
          message: data.error || 'API Key tidak valid atau ditolak oleh Google.'
        });
      }
    } catch {
      sound.playError();
      setTestResult({
        success: false,
        message: 'Gagal terhubung ke internet/server untuk menguji kunci.'
      });
    } finally {
      setTestingKey(false);
    }
  };

  const handleSave = () => {
    sound.playClick();
    const finalProvider = apiKey.trim() ? 'gemini' : provider;
    onSaveConfig({
      provider: finalProvider,
      apiKey: apiKey.trim(),
      customModel: selectedModel || undefined
    });
    setSavedAlert(true);
    setTimeout(() => {
      setSavedAlert(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-4 select-none">
      <div className="xp-window w-full max-w-md bg-[#ece9d8] shadow-2xl overflow-hidden border-2 border-[#0055eb] rounded-t-md">
        {/* Title Bar */}
        <div className="xp-titlebar h-7 px-2 flex items-center justify-between text-xs font-bold text-white">
          <span className="flex items-center gap-1.5 truncate">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
            <span>Opsi & Pengaturan AI Engine</span>
          </span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-4 h-4 bg-red-600 border border-white text-white flex items-center justify-center rounded-xs text-[10px] hover:brightness-110 shrink-0"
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
        <div className="p-3 bg-white border-l border-r border-b border-[#7f9db9] text-xs min-h-[250px] max-h-[75vh] overflow-y-auto">
          {activeTab === 'ai' && (
            <div className="flex flex-col gap-3">
              <div className="text-gray-700 leading-relaxed">
                Pilih mesin analisis yang ingin digunakan untuk memeriksa email:
              </div>

              {/* Radio Engine 1: Gemini AI */}
              <label className="flex items-start gap-2 p-2 rounded-xs border border-blue-200 bg-[#f4f7fd] cursor-pointer hover:border-blue-500">
                <input
                  type="radio"
                  name="provider"
                  value="gemini"
                  checked={provider === 'gemini'}
                  onChange={() => setProvider('gemini')}
                  className="mt-0.5"
                />
                <div className="w-full">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900 block">Google Gemini AI</span>
                    <span className="text-[10px] text-blue-800 font-semibold bg-blue-100 px-1.5 py-0.2 rounded-xs">
                      {hasServerGemini ? 'Sistem Cloud Aktif' : 'Auto Model Discovery'}
                    </span>
                  </div>
                  <span className="text-gray-600 text-[11px] block mt-0.5 mb-1.5">
                    {hasServerGemini 
                      ? 'Kunci Gemini AI sudah terpasang di sistem server. Semua pengunjung langsung dapat menggunakannya.'
                      : 'Sistem otomatis mendeteksi model Gemini yang didukung oleh API Key akun Anda.'}
                  </span>

                  {hasServerGemini && (
                    <div className="mb-2 p-1.5 bg-emerald-50 border border-emerald-400 rounded-xs flex items-center gap-1.5 text-[11px] text-emerald-800">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span><strong>Siap Pakai:</strong> API Key sistem aktif (Vercel/Local). Tidak wajib isi kunci manual.</span>
                    </div>
                  )}

                  <div className="mt-1 pt-1.5 border-t border-gray-200 flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold text-gray-700 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Key className="w-3.5 h-3.5 text-amber-600" />
                        {hasServerGemini ? 'Custom API Key (Opsional):' : 'Gemini API Key:'}
                      </span>
                      {hasServerGemini && (
                        <span className="text-[10px] text-gray-500 font-normal italic">
                          Kosongkan bila pakai kunci sistem
                        </span>
                      )}
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="password"
                        placeholder={hasServerGemini ? "Memakai Kunci Sistem Server bawaan" : "AIzaSy..."}
                        value={apiKey}
                        onChange={(e) => {
                          setApiKey(e.target.value);
                          setProvider('gemini');
                          setTestResult(null);
                        }}
                        className="xp-input flex-1 p-1.5 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleTestKey}
                        disabled={testingKey || (!apiKey.trim() && !hasServerGemini)}
                        className="xp-btn px-2.5 py-1 text-[11px] font-semibold text-blue-900 disabled:opacity-50 shrink-0 flex items-center gap-1"
                      >
                        {testingKey && <RotateCw className="w-3 h-3 animate-spin" />}
                        <span>{testingKey ? 'Memindai...' : (apiKey.trim() ? 'Uji Kunci' : 'Uji Kunci Sistem')}</span>
                      </button>
                    </div>

                    {/* Test Key Result */}
                    {testResult && (
                      <div
                        className={`p-1.5 rounded-xs text-[11px] flex items-start gap-1.5 ${
                          testResult.success
                            ? 'bg-emerald-50 border border-emerald-500 text-emerald-800'
                            : 'bg-red-50 border border-red-500 text-red-800'
                        }`}
                      >
                        {testResult.success ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                        )}
                        <span className="leading-tight">{testResult.message}</span>
                      </div>
                    )}

                    {/* Supported Models Selector (if discovered) */}
                    {availableModels.length > 0 && (
                      <div className="mt-1 p-2 bg-[#eef3fb] border border-[#bcd0ee] rounded-xs flex flex-col gap-1">
                        <label className="font-semibold text-gray-800 flex items-center gap-1">
                          <Cpu className="w-3.5 h-3.5 text-blue-700" />
                          <span>Pilih Model Gemini Aktif ({availableModels.length} Tersedia):</span>
                        </label>
                        <select
                          value={selectedModel}
                          onChange={(e) => setSelectedModel(e.target.value)}
                          className="xp-input w-full p-1 font-semibold text-blue-900"
                        >
                          {availableModels.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              </label>

              {/* Radio Engine 2: Local Heuristics */}
              <label className="flex items-start gap-2 p-2 rounded-xs border border-gray-200 bg-[#f9f9f6] cursor-pointer hover:border-gray-400">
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
                    Smart Heuristic Engine v2.6 (Bawaan / Tanpa API Key)
                  </span>
                  <span className="text-gray-600 text-[11px] block mt-0.5">
                    100% lokal, cepat, dan bekerja offline tanpa kuota. Sudah diperbaiki dengan pencocokan kata utuh (*whole-word boundary*).
                  </span>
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
                  <li>Deteksi spoofing SPF/DKIM & header Reply-To</li>
                  <li>Inspeksi muatan malware (.exe, .iso, .apk)</li>
                  <li>Dukungan paste email mentah / header RFC822</li>
                  <li>Audit logging otomatis & export CSV</li>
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
                <p className="text-[10px] text-gray-400 mt-1">Versi 2.6.6 (Build 2600.model_discovery)</p>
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
