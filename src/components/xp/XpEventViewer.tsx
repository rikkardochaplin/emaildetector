'use client';

import React, { useState, useEffect } from 'react';
import { ScanLogEntry } from '@/types/log';
import { 
  X, 
  RotateCw, 
  Trash2, 
  Download, 
  Search, 
  AlertCircle, 
  AlertTriangle, 
  Info, 
  User, 
  FileText,
  ShieldAlert,
  Lock,
  KeyRound
} from 'lucide-react';
import { sound } from '@/lib/sound';

interface XpEventViewerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const XpEventViewer: React.FC<XpEventViewerProps> = ({ isOpen, onClose }) => {
  const [logs, setLogs] = useState<ScanLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filterLevel, setFilterLevel] = useState<'all' | 'dangerous' | 'suspicious' | 'safe'>('all');
  const [filterEventType, setFilterEventType] = useState<'all' | 'scan' | 'access' | 'intrusion'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLog, setSelectedLog] = useState<ScanLogEntry | null>(null);
  const [adminPin, setAdminPin] = useState('');
  const [serverAuthState, setServerAuthState] = useState<'unlocked' | 'locked' | 'unconfigured'>('unlocked');
  const [authError, setAuthError] = useState<string | null>(null);

  const getSavedPin = () => {
    try {
      return adminPin || sessionStorage.getItem('detectorlantra_admin_pin') || '';
    } catch {
      return adminPin;
    }
  };

  const fetchLogs = async (pinOverride?: string) => {
    setIsLoading(true);
    setAuthError(null);
    const activePin = pinOverride !== undefined ? pinOverride : getSavedPin();
    try {
      let serverLogs: ScanLogEntry[] = [];
      try {
        const res = await fetch('/api/logs', {
          headers: activePin ? { 'x-admin-pin': activePin } : undefined
        });
        if (res.ok) {
          const data = await res.json();
          serverLogs = data.logs || [];
          setServerAuthState('unlocked');
          if (activePin) {
            try {
              sessionStorage.setItem('detectorlantra_admin_pin', activePin);
            } catch {
              // ignore
            }
          }
        } else if (res.status === 401) {
          setServerAuthState('locked');
          const errData = await res.json().catch(() => ({}));
          if (activePin) {
            setAuthError(errData.error || 'Admin PIN salah.');
          }
        } else if (res.status === 403) {
          setServerAuthState('unconfigured');
        }
      } catch {
        // serverless offline fallback
      }

      // Merge with client-side localStorage so logs are 100% persistent on Vercel
      let clientLogs: ScanLogEntry[] = [];
      try {
        const saved = localStorage.getItem('xp_mailshield_audit_logs');
        if (saved) clientLogs = JSON.parse(saved);
      } catch {
        // ignore
      }

      const combined = [...clientLogs, ...serverLogs];
      const uniqueMap = new Map<string, ScanLogEntry>();
      combined.forEach((item) => {
        if (item && item.id && !uniqueMap.has(item.id)) {
          uniqueMap.set(item.id, item);
        }
      });

      const uniqueList = Array.from(uniqueMap.values()).sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );

      setLogs(uniqueList);
      if (uniqueList.length > 0 && !selectedLog) {
        setSelectedLog(uniqueList[0]);
      }
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchLogs();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClear = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus semua riwayat log audit ini?')) return;
    sound.playClick();
    const activePin = getSavedPin();
    try {
      const res = await fetch('/api/logs', {
        method: 'DELETE',
        headers: activePin ? { 'x-admin-pin': activePin } : undefined
      });
      if (res.status === 401) {
        setServerAuthState('locked');
        setAuthError('Masukkan Admin PIN untuk ikut menghapus log di server.');
      }
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem('xp_mailshield_audit_logs');
    } catch {
      // ignore
    }
    setLogs([]);
    setSelectedLog(null);
  };

  const handleExportCSV = () => {
    sound.playClick();
    if (logs.length === 0) {
      alert('Tidak ada log untuk diekspor.');
      return;
    }

    const headers = ['ID', 'Tipe Event', 'Waktu', 'Pengguna', 'Divisi', 'Subjek / Aktivitas', 'Pengirim / Path', 'Level Ancaman', 'Skor', 'IP Address', 'Lokasi', 'Engine', 'Keterangan'];
    const rows = logs.map(l => [
      `"${l.id}"`,
      `"${l.eventType || 'scan'}"`,
      `"${new Date(l.timestamp).toLocaleString('id-ID')}"`,
      `"${l.userName}"`,
      `"${l.department || '-'}"`,
      `"${(l.emailSubject || '').replace(/"/g, '""')}"`,
      `"${(l.sender || '').replace(/"/g, '""')}"`,
      `"${l.threatLevel}"`,
      l.threatScore,
      `"${l.ip}"`,
      `"${l.location}"`,
      `"${l.analyzedWith}"`,
      `"${(l.reason || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `detectorlantra_audit_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLogs = logs.filter(l => {
    const eventType = l.eventType || 'scan';
    if (filterEventType !== 'all' && eventType !== filterEventType) return false;
    if (filterLevel !== 'all' && l.threatLevel !== filterLevel) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchUser = l.userName.toLowerCase().includes(q);
      const matchSubject = l.emailSubject.toLowerCase().includes(q);
      const matchIp = l.ip.toLowerCase().includes(q);
      const matchSender = l.sender.toLowerCase().includes(q);
      const matchReason = (l.reason || '').toLowerCase().includes(q);
      if (!matchUser && !matchSubject && !matchIp && !matchSender && !matchReason) return false;
    }
    return true;
  });

  const getEventIcon = (level: ScanLogEntry['threatLevel']) => {
    switch (level) {
      case 'dangerous':
        return <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />;
      case 'suspicious':
        return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />;
      case 'safe':
      default:
        return <Info className="w-4 h-4 text-blue-600 shrink-0" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-4 select-none text-xs">
      <div className="xp-window w-full max-w-4xl bg-[#ece9d8] shadow-2xl flex flex-col max-h-[92vh] border-2 border-[#0055eb] rounded-t-md overflow-hidden">
        {/* Title Bar */}
        <div className="xp-titlebar h-7 px-2 flex items-center justify-between text-white font-bold">
          <div className="flex items-center gap-1.5 truncate mr-2">
            <FileText className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
            <span className="truncate">
              <span className="hidden sm:inline">Event Viewer - [Security & User Audit Logs (eventvwr.msc)]</span>
              <span className="sm:hidden">Event Viewer (Logs)</span>
            </span>
          </div>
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

        {/* Toolbar */}
        <div className="bg-[#ece9d8] border-b border-[#9c9a91] px-2 py-1 flex items-center justify-between flex-wrap gap-1.5">
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                sound.playClick();
                fetchLogs();
              }}
              className="xp-btn px-2.5 py-0.5 flex items-center gap-1 text-gray-800"
              title="Segarkan Log"
            >
              <RotateCw className={`w-3 h-3 text-blue-700 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Segarkan</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="xp-btn px-2.5 py-0.5 flex items-center gap-1 text-emerald-800 font-semibold"
              title="Unduh file Excel / CSV"
            >
              <Download className="w-3 h-3 text-emerald-600" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handleClear}
              className="xp-btn px-2 py-0.5 flex items-center gap-1 text-red-700"
              title="Hapus riwayat log"
            >
              <Trash2 className="w-3 h-3 text-red-600" />
              <span>Bersihkan</span>
            </button>
          </div>

          {/* Search & Filter */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 border border-[#7f9db9] rounded-xs">
              <Search className="w-3 h-3 text-gray-400" />
              <input
                type="text"
                placeholder="Cari user / subjek / IP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="outline-none text-[11px] w-28 sm:w-36"
              />
            </div>

            <select
              value={filterEventType}
              onChange={(e) => setFilterEventType(e.target.value as unknown as typeof filterEventType)}
              className="xp-input px-1 py-0.5 text-[11px] font-semibold text-gray-800"
            >
              <option value="all">Semua Event ({logs.length})</option>
              <option value="intrusion">🚨 Intrusi / Serangan</option>
              <option value="access">🚪 Akses Masuk</option>
              <option value="scan">📧 Scan Email</option>
            </select>

            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value as unknown as typeof filterLevel)}
              className="xp-input px-1 py-0.5 text-[11px] font-semibold text-gray-800"
            >
              <option value="all">Semua Level</option>
              <option value="dangerous">🛑 Bahaya Kritis</option>
              <option value="suspicious">⚠️ Mencurigakan</option>
              <option value="safe">ℹ️ Aman</option>
            </select>
          </div>
        </div>

        {/* Admin Server Log Lock Banner */}
        {serverAuthState === 'locked' && (
          <div className="bg-amber-50 border-b border-amber-300 px-2.5 py-1.5 flex items-center justify-between flex-wrap gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 text-amber-900">
              <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>
                <strong>Log Server Terkunci:</strong> Menampilkan log browser lokal saja. Masukkan Admin PIN untuk membuka log server terpusat.
              </span>
              {authError && <span className="text-red-700 font-semibold">({authError})</span>}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sound.playClick();
                fetchLogs(adminPin);
              }}
              className="flex items-center gap-1"
            >
              <input
                type="password"
                placeholder="Admin PIN..."
                value={adminPin}
                onChange={(e) => setAdminPin(e.target.value)}
                className="xp-input px-1.5 py-0.5 text-[11px] w-28"
              />
              <button
                type="submit"
                className="xp-btn px-2 py-0.5 flex items-center gap-1 text-[11px] font-semibold text-blue-900"
              >
                <KeyRound className="w-3 h-3" />
                <span>Buka</span>
              </button>
            </form>
          </div>
        )}

        {serverAuthState === 'unconfigured' && (
          <div className="bg-blue-50 border-b border-blue-200 px-2.5 py-1 flex items-center gap-1.5 text-[10px] text-blue-900">
            <Lock className="w-3 h-3 text-blue-700 shrink-0" />
            <span>
              Endpoint <code>/api/logs</code> diproteksi otomatis. Tambahkan env <code>ADMIN_AUDIT_PIN</code> di Vercel untuk membuka log server terpusat dari UI ini.
            </span>
          </div>
        )}

        {/* Table & Details Split Pane */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {/* Table Area (Horizontal swipe on mobile) */}
          <div className="overflow-x-auto overflow-y-auto max-h-[260px] sm:max-h-[320px] border-b border-[#7f9db9]">
            <table className="w-full min-w-[580px] text-left border-collapse text-[11px]">
              <thead className="bg-[#ece9d8] sticky top-0 border-b border-[#9c9a91] text-gray-800 select-none shadow-xs">
                <tr>
                  <th className="p-1.5 border-r border-[#d4d0c8] w-8 text-center">Tipe</th>
                  <th className="p-1.5 border-r border-[#d4d0c8] w-36">Tanggal & Waktu</th>
                  <th className="p-1.5 border-r border-[#d4d0c8] w-32">Pengguna (User)</th>
                  <th className="p-1.5 border-r border-[#d4d0c8]">Subjek Email</th>
                  <th className="p-1.5 border-r border-[#d4d0c8] w-16 text-center">Skor</th>
                  <th className="p-1.5 w-32">IP / Lokasi</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-gray-500 italic">
                      Tidak ada catatan aktivitas audit yang sesuai.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => {
                    const isSelected = selectedLog?.id === log.id;
                    return (
                      <tr
                        key={log.id}
                        onClick={() => {
                          sound.playClick();
                          setSelectedLog(log);
                        }}
                        className={`cursor-pointer border-b border-gray-100 ${
                          isSelected
                            ? 'bg-[#316ac5] text-white'
                            : 'hover:bg-[#f0f4fc] text-gray-900 odd:bg-white even:bg-[#fafafa]'
                        }`}
                      >
                        <td className="p-1.5 text-center">
                          {getEventIcon(log.threatLevel)}
                        </td>
                        <td className="p-1.5 font-mono text-[10px] whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString('id-ID')}
                        </td>
                        <td className="p-1.5 font-semibold truncate max-w-[120px]">
                          {log.userName}
                          {log.department && (
                            <span className={`block text-[10px] ${isSelected ? 'text-blue-100' : 'text-gray-500'}`}>
                              {log.department}
                            </span>
                          )}
                        </td>
                        <td className="p-1.5 truncate max-w-[200px]" title={log.emailSubject}>
                          {log.emailSubject}
                        </td>
                        <td className="p-1.5 text-center font-bold">
                          <span
                            className={`px-1 py-0.2 rounded-xs text-[10px] ${
                              log.threatLevel === 'dangerous'
                                ? 'bg-red-600 text-white'
                                : log.threatLevel === 'suspicious'
                                ? 'bg-amber-500 text-black'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {log.threatScore}
                          </span>
                        </td>
                        <td className="p-1.5 font-mono text-[10px] truncate max-w-[120px]" title={`${log.ip} (${log.location})`}>
                          {log.ip}
                          <span className={`block text-[9px] ${isSelected ? 'text-blue-200' : 'text-gray-400'}`}>
                            {log.location}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Event Properties Detail Pane */}
          {selectedLog ? (
            <div className="p-3 bg-[#fdfdfc] border-t border-[#7f9db9] flex flex-col gap-1.5 text-[11px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-gray-200 pb-1">
                <span className="font-bold text-gray-800 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-blue-700" />
                  Rincian Event Log: #{selectedLog.id}
                </span>
                <span className="text-[10px] text-gray-500">
                  {new Date(selectedLog.timestamp).toUTCString()}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5">
                <div>
                  <span className="text-gray-500 block text-[10px]">Nama Pengguna:</span>
                  <strong className="text-gray-900">{selectedLog.userName}</strong>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">Departemen / Divisi:</span>
                  <strong className="text-gray-900">{selectedLog.department || '-'}</strong>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">IP Client:</span>
                  <span className="font-mono text-gray-900 font-semibold">{selectedLog.ip}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">Lokasi Wilayah:</span>
                  <span className="text-gray-900">{selectedLog.location}</span>
                </div>
              </div>

              <div className="mt-1 p-2 bg-[#f4f2e9] border border-[#d8d6c8] rounded-xs flex flex-col gap-1">
                <div>
                  <span className="text-gray-500 font-semibold">Pengirim Email (From): </span>
                  <span className="font-mono text-gray-900">{selectedLog.sender}</span>
                </div>
                <div>
                  <span className="text-gray-500 font-semibold">Subjek: </span>
                  <span className="font-bold text-gray-900">{selectedLog.emailSubject}</span>
                </div>
                <div>
                  <span className="text-gray-500 font-semibold">Hasil Analisis: </span>
                  <strong className={selectedLog.threatLevel === 'dangerous' ? 'text-red-700' : selectedLog.threatLevel === 'suspicious' ? 'text-amber-700' : 'text-emerald-700'}>
                    Level {selectedLog.threatLevel.toUpperCase()} (Skor: {selectedLog.threatScore}/100)
                  </strong>
                  <span className="text-gray-500 ml-2">via {selectedLog.analyzedWith}</span>
                </div>
                {selectedLog.reason && (
                  <div>
                    <span className="text-gray-500 font-semibold">Detail Keamanan: </span>
                    <span className="text-gray-900">{selectedLog.reason}</span>
                  </div>
                )}
                <div className="text-[10px] text-gray-500 truncate" title={selectedLog.userAgent}>
                  <span className="font-semibold">User-Agent: </span>{selectedLog.userAgent}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 text-center text-gray-400 italic">
              Pilih salah satu baris log di atas untuk melihat rincian event.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-2 bg-[#ece9d8] border-t border-[#9c9a91] flex items-center justify-between">
          <span className="text-gray-600 text-[11px]">
            Total Catatan: <strong>{logs.length}</strong> event audit
          </span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="xp-btn xp-btn-primary px-4 py-1 text-xs font-bold text-blue-900"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
