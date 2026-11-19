export type ThreatLevel = 'safe' | 'suspicious' | 'dangerous';

export interface EmailAnalysisInput {
  sender: string;
  replyTo?: string;
  subject: string;
  body: string;
  links?: string[];
  attachments?: string[];
  rawEmail?: string;
}

export interface ThreatFactor {
  category: 'spoofing' | 'social_engineering' | 'links' | 'malware' | 'urgency';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  evidence?: string;
}

export interface EmailAnalysisResult {
  threatLevel: ThreatLevel;
  threatScore: number; // 0 - 100
  summary: string;
  attackerIntent: string;
  threatFactors: ThreatFactor[];
  technicalDetails: {
    senderAuthenticity: string;
    domainCheck: string;
    linkSafety: string;
    attachmentRisk: string;
  };
  recommendations: string[];
  analyzedWith: string; // 'Gemini AI' | 'OpenAI' | 'Smart Heuristic Engine'
  timestamp: string;
}

export interface ApiConfig {
  provider: 'gemini' | 'openai' | 'local';
  apiKey?: string;
  customModel?: string;
}
