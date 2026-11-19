import { ScanLogEntry } from '@/types/log';
import fs from 'fs';
import path from 'path';

// In-memory buffer for high speed and serverless compatibility
const globalLogs: ScanLogEntry[] = [
  {
    id: 'init-demo-1',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    userName: 'Budi Santoso',
    department: 'IT & Security',
    emailSubject: 'URGENT: Validasi Rekening KlikBCA Anda Dalam 1x24 Jam',
    sender: 'Bank Central Asia <security-alert@klikbca-verifikasi-portal.online>',
    threatLevel: 'dangerous',
    threatScore: 100,
    ip: '182.253.110.42',
    location: 'Jakarta, ID',
    userAgent: 'Mozilla/5.0 (Windows NT 5.1; rv:52.0) Gecko/20100101 Firefox/52.0',
    analyzedWith: 'Smart Heuristic Engine v2.6'
  },
  {
    id: 'init-demo-2',
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
    userName: 'Dewi Lestari',
    department: 'Procurement',
    emailSubject: 'Konfirmasi Registrasi Pengunjung: Manufacturing Indonesia',
    sender: 'Pamerindo Indonesia Events <registration@pamerindo.com>',
    threatLevel: 'safe',
    threatScore: 0,
    ip: '114.124.205.18',
    location: 'Jakarta, ID',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
    analyzedWith: 'Smart Heuristic Engine v2.6'
  }
];

function getFilePath(): string {
  return path.join(process.cwd(), 'data', 'scan-logs.json');
}

function loadFromFile() {
  try {
    const filePath = getFilePath();
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        globalLogs.length = 0;
        globalLogs.push(...parsed);
      }
    }
  } catch {
    // Read-only filesystem in serverless, ignore
  }
}

function saveToFile() {
  try {
    const filePath = getFilePath();
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(globalLogs.slice(0, 300), null, 2), 'utf-8');
  } catch {
    // Read-only in production serverless, keep in-memory
  }
}

// Initial load
loadFromFile();

export function getLogs(): ScanLogEntry[] {
  return [...globalLogs];
}

export function addLog(entry: Omit<ScanLogEntry, 'id' | 'timestamp'> & { timestamp?: string }): ScanLogEntry {
  const newEntry: ScanLogEntry = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: entry.timestamp || new Date().toISOString()
  };

  // Prepend to top
  globalLogs.unshift(newEntry);

  // Keep max 300 logs
  if (globalLogs.length > 300) {
    globalLogs.pop();
  }

  saveToFile();
  return newEntry;
}

export function clearLogs(): void {
  globalLogs.length = 0;
  saveToFile();
}
