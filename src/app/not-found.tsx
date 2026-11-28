'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ShieldAlert, Home } from 'lucide-react';

export default function NotFound() {
  useEffect(() => {
    const path = window.location.pathname + window.location.search;
    fetch('/api/access-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'probe',
        path
      })
    }).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#3a6ea5]">
      <div className="xp-window w-full max-w-md bg-[#ece9d8] border-2 border-[#0055eb] rounded-t-md shadow-2xl overflow-hidden">
        <div className="xp-titlebar h-8 px-3 flex items-center gap-2 text-white font-bold text-xs">
          <ShieldAlert className="w-4 h-4 text-yellow-300" />
          <span>DetectorLantra - 404 Not Found</span>
        </div>
        <div className="p-5 flex flex-col items-center text-center gap-3 text-xs text-gray-800">
          <div className="w-12 h-12 rounded-full bg-red-100 border border-red-300 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-red-600" />
          </div>
          <h1 className="font-bold text-sm text-gray-900">Halaman Tidak Ditemukan (404)</h1>
          <p className="text-gray-600 leading-relaxed">
            Halaman yang Anda tuju tidak tersedia. Aktivitas akses ini telah dicatat oleh sistem keamanan DetectorLantra.
          </p>
          <Link
            href="/"
            className="xp-btn px-4 py-1.5 font-semibold text-gray-900 flex items-center gap-1.5 mt-1"
          >
            <Home className="w-3.5 h-3.5 text-blue-700" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
