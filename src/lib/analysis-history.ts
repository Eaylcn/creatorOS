import type { VideoAnalysisResponse, ShortsAnalysisResponse, ShortsGeneratorResponse, TrendRadarResponse } from "./types";

export type HistoryMode = "video" | "shorts" | "shorts-generator" | "trend-radar";
export type ShortsGeneratorHistorySubMode = "gaming-video" | "gaming-free" | "vibecoding";

export interface AnalysisRecord {
  id: string;
  createdAt: string; // ISO 8601
  gameName: string;
  episode: string;
  mode: HistoryMode;
  subMode?: ShortsGeneratorHistorySubMode;
  result: VideoAnalysisResponse | ShortsAnalysisResponse | ShortsGeneratorResponse | TrendRadarResponse;
  seen?: boolean;
}

const STORAGE_KEY = "creatoros_analysis_history";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
}

/** Get all analysis records, newest first */
export function getAnalysisHistory(): AnalysisRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const records: AnalysisRecord[] = JSON.parse(raw);
    return records.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return [];
  }
}

/** Save a new analysis record */
export function saveAnalysis(
  params: Pick<AnalysisRecord, "gameName" | "episode" | "mode" | "result">
): AnalysisRecord {
  const record: AnalysisRecord = {
    id: generateId(),
    createdAt: new Date().toISOString(),
    ...params,
  };
  const history = getAnalysisHistory();
  history.unshift(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return record;
}

/** Delete an analysis record by ID */
export function deleteAnalysis(id: string): void {
  const history = getAnalysisHistory().filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

/** Mark a record as seen */
export function markAsSeen(id: string): void {
  const history = getAnalysisHistory();
  const record = history.find((r) => r.id === id);
  if (record) {
    record.seen = true;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }
}

/** Get a single analysis record by ID */
export function getAnalysisById(id: string): AnalysisRecord | null {
  return getAnalysisHistory().find((r) => r.id === id) ?? null;
}
