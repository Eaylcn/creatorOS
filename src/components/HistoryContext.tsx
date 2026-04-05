"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { getAnalysisHistory, saveAnalysis, deleteAnalysis, markAsSeen } from "@/lib/analysis-history";
import type { AnalysisRecord, HistoryMode, ShortsGeneratorHistorySubMode } from "@/lib/analysis-history";
import type { VideoAnalysisResponse, ShortsAnalysisResponse, ShortsGeneratorResponse, TrendRadarResponse } from "@/lib/types";

interface HistoryContextValue {
  history: AnalysisRecord[];
  addRecord: (params: { gameName: string; episode: string; mode: HistoryMode; subMode?: ShortsGeneratorHistorySubMode; result: VideoAnalysisResponse | ShortsAnalysisResponse | ShortsGeneratorResponse | TrendRadarResponse }) => void;
  removeRecord: (id: string) => void;
  markRecordSeen: (id: string) => void;
  pendingRecord: AnalysisRecord | null;
  setPendingRecord: (record: AnalysisRecord | null) => void;
  consumePendingRecord: (modes: HistoryMode[]) => AnalysisRecord | null;
}

const HistoryContext = createContext<HistoryContextValue | null>(null);

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [pendingRecord, setPendingRecord] = useState<AnalysisRecord | null>(null);

  useEffect(() => {
    setHistory(getAnalysisHistory());
  }, []);

  const addRecord = useCallback((params: { gameName: string; episode: string; mode: HistoryMode; subMode?: ShortsGeneratorHistorySubMode; result: VideoAnalysisResponse | ShortsAnalysisResponse | ShortsGeneratorResponse | TrendRadarResponse }) => {
    saveAnalysis(params);
    setHistory(getAnalysisHistory());
  }, []);

  const removeRecord = useCallback((id: string) => {
    deleteAnalysis(id);
    setHistory(getAnalysisHistory());
  }, []);

  const markRecordSeen = useCallback((id: string) => {
    markAsSeen(id);
    setHistory(getAnalysisHistory());
  }, []);

  const consumePendingRecord = useCallback((modes: HistoryMode[]) => {
    if (pendingRecord && modes.includes(pendingRecord.mode)) {
      const record = pendingRecord;
      setPendingRecord(null);
      return record;
    }
    return null;
  }, [pendingRecord]);

  return (
    <HistoryContext.Provider value={{ history, addRecord, removeRecord, markRecordSeen, pendingRecord, setPendingRecord, consumePendingRecord }}>
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory() {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error("useHistory must be used within HistoryProvider");
  return ctx;
}
