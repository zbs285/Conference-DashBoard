export const CONFERENCE_CATEGORIES = [
  "General AI / Machine Learning",
  "NLP / LLM",
  "Speech / Audio AI",
  "Computer Vision / Graphics / Multimedia",
  "Search / Recommendation / Data Mining",
  "Robotics / Embodied AI",
  "Other",
] as const;

export const CONFERENCE_SUBJECTS = [
  "计算机体系结构/并行与分布计算/存储系统",
  "计算机网络",
  "网络与信息安全",
  "软件工程/系统软件/程序设计语言",
  "数据库/数据挖掘/内容检索",
  "计算机科学理论",
  "计算机图形学与多媒体",
  "人工智能",
  "人机交互与普适计算",
  "交叉/综合/新兴",
] as const;

export type ConferenceCategory = (typeof CONFERENCE_CATEGORIES)[number];
export type ConferenceSubject = (typeof CONFERENCE_SUBJECTS)[number];
export type ConferenceTier = "core" | "additional";
export type ConferencePriority = "甲" | "乙" | "丙";
export const CONFERENCE_PRIORITY_LABELS: Record<ConferencePriority, "A级" | "B级" | "C级"> = {
  甲: "A级",
  乙: "B级",
  丙: "C级",
};
export type CCFRank = "A" | "B" | "C";
export type ConferenceStatus = "confirmed" | "partial" | "tentative" | "tba" | "postponed" | "cancelled";
export type ConferenceEventType = "main" | "workshop" | "tutorial" | "expo" | "industry" | "career" | "other";

export interface ConferenceLocation {
  city: string | null;
  country: string | null;
  region: string | null;
  role: "main" | "satellite" | "virtual";
  venue?: string | null;
}

export interface ConferenceEvent {
  type: ConferenceEventType;
  label: string;
  start: string | null;
  end: string | null;
  locationIndex?: number;
}

export type SourceSupport = "overall_dates" | "location" | "events" | "status";

export interface ConferenceSource {
  type: "official_conference_site" | "official_organization" | "future_meetings" | "official_program";
  label: string;
  url: string;
  supports: SourceSupport[];
}

export interface ConferenceRecord {
  id: string;
  seriesId: string;
  name: string;
  fullName: string;
  year: number;
  category: ConferenceCategory;
  tier: ConferenceTier;
  priority: ConferencePriority;
  ccfRank: CCFRank;
  subject: ConferenceSubject;
  publisher: string;
  catalogUrl: string;
  status: ConferenceStatus;
  overallStart: string | null;
  overallEnd: string | null;
  locations: ConferenceLocation[];
  events: ConferenceEvent[];
  sources: ConferenceSource[];
  lastVerifiedAt: string | null;
  notes: string | null;
}

export interface ConferenceCatalogEntry {
  id: string;
  name: string;
  fullName: string;
  subject: ConferenceSubject;
  ccfRank: CCFRank;
  priority: ConferencePriority;
  publisher: string;
  catalogUrl: string;
  pdfPage: number;
  category: ConferenceCategory;
  inactiveYears: number[];
}

export type ParserName = "generic" | "icml" | "neurips" | "iclr" | "acl" | "cvpr" | "kdd" | "aaai" | "ieee" | "acm";

export interface ConferenceSourceConfig {
  id: string;
  name: string;
  fullName: string;
  category: ConferenceCategory;
  tier: ConferenceTier;
  currentYearUrl: string;
  futureMeetingsUrl?: string;
  officialDomains: string[];
  parser: ParserName;
  activeYears?: number[];
}

export interface ParsedConferenceCandidate {
  overallStart: string | null;
  overallEnd: string | null;
  locations: ConferenceLocation[];
  events: ConferenceEvent[];
  status: ConferenceStatus;
  confidence: number;
  evidence: string[];
}

export interface SyncError {
  conferenceId: string;
  url: string;
  message: string;
  at: string;
}

export interface SyncStatusFile {
  lastAttemptAt: string | null;
  lastSuccessfulSyncAt: string | null;
  checked: number;
  verified: number;
  updated: number;
  skipped: number;
  failed: number;
  incomplete: number;
  running: boolean;
  errors: SyncError[];
  message: string;
}

export interface SyncResult extends SyncStatusFile {
  durationMs: number;
}
