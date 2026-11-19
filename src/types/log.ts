import { ThreatLevel } from './email';

export interface ScanLogEntry {
  id: string;
  timestamp: string;
  userName: string;
  department?: string;
  emailSubject: string;
  sender: string;
  threatLevel: ThreatLevel;
  threatScore: number;
  ip: string;
  location: string;
  userAgent: string;
  analyzedWith: string;
}
