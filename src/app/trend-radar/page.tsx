"use client";

import { useState, useRef, useEffect } from "react";
import { TrendRadarInput } from "@/components/trend-radar/TrendRadarInput";
import { TrendRadarResults } from "@/components/trend-radar/TrendRadarResults";
import { TrendScanLoader } from "@/components/trend-radar/TrendScanLoader";
import { useHistory } from "@/components/HistoryContext";
import type { TrendPlatform, TrendContentType, TrendRadarResponse } from "@/lib/types";

export default function TrendRadarPage() {
  const [platform, setPlatform] = useState<TrendPlatform>("Hepsi");
  const [niche, setNiche] = useState("");
  const [contentType, setContentType] = useState<TrendContentType>("Hepsi");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrendRadarResponse | null>(null);
  const [inputCollapsed, setInputCollapsed] = useState(false);

  const resultsRef = useRef<HTMLDivElement>(null);
  const { addRecord, consumePendingRecord, pendingRecord } = useHistory();

  useEffect(() => {
    const record = consumePendingRecord(["trend-radar"]);
    if (!record) return;
    setResult(record.result as TrendRadarResponse);
    const savedNiche = record.gameName && record.gameName !== "Genel Gaming" ? record.gameName : "";
    setNiche(savedNiche);
    setInputCollapsed(true);
    setError(null);
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }, [pendingRecord, consumePendingRecord]);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/scan-trends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, niche, contentType }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Trend taraması başarısız oldu.");
      }

      const data: TrendRadarResponse = await res.json();
      setResult(data);
      setInputCollapsed(true);

      // Geçmişe kaydet
      addRecord({
        gameName: niche.trim() || "Genel Gaming",
        episode: "",
        mode: "trend-radar",
        result: data,
      });

      // Auto-scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Bilinmeyen hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleNewScan = () => {
    setInputCollapsed(false);
    setResult(null);
    setError(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-on-surface tracking-tight">Trend Radar</h1>
          <p className="text-[0.875rem] text-on-surface-variant mt-1">
            Gaming dünyasındaki güncel trendleri tara, viral içerik fırsatlarını yakala.
          </p>
        </div>
        {result && (
          <button
            onClick={handleNewScan}
            className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-xl text-[0.8125rem] font-semibold hover:bg-primary/20 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">refresh</span>
            Yeni Tarama
          </button>
        )}
      </div>

      {/* Input Section */}
      {inputCollapsed ? (
        <button
          onClick={() => setInputCollapsed(false)}
          className="w-full bg-surface-container-lowest rounded-xl p-4 flex items-center justify-between hover:bg-primary/5 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-[18px]">tune</span>
            <span className="text-[0.8125rem] text-on-surface">
              <span className="font-semibold">{platform}</span>
              <span className="text-on-surface-variant mx-2">·</span>
              <span>{niche.trim() || "Genel Gaming"}</span>
              <span className="text-on-surface-variant mx-2">·</span>
              <span>{contentType}</span>
            </span>
          </div>
          <span className="material-symbols-outlined text-on-surface-variant text-[18px]">expand_more</span>
        </button>
      ) : (
        <TrendRadarInput
          platform={platform}
          setPlatform={setPlatform}
          niche={niche}
          setNiche={setNiche}
          contentType={contentType}
          setContentType={setContentType}
          onSubmit={handleSubmit}
          loading={loading}
        />
      )}

      {/* Loading */}
      {loading && <TrendScanLoader />}

      {/* Error */}
      {error && (
        <div className="bg-error/10 text-error rounded-xl px-5 py-4 text-[0.8125rem] flex items-center gap-3">
          <span className="material-symbols-outlined text-[18px]">error</span>
          {error}
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div ref={resultsRef}>
          <TrendRadarResults data={result} />
        </div>
      )}

      {/* Footer */}
      <p className="text-[0.6875rem] text-on-surface-variant/50 text-center pt-4">
        Claude AI web araştırması ile desteklenmektedir
      </p>
    </div>
  );
}
