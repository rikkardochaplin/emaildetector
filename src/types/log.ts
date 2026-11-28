import { ThreatLevel } from './email';

export type LogEventType = 'scan' | 'access' | 'intrusion';

export interface ScanLogEntry {
  id: string;
  timestamp: string;
  eventType?: LogEventType;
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
  path?: string;
  reason?: string;
}
