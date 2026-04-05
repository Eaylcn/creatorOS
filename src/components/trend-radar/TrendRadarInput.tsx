"use client";

import type { TrendPlatform, TrendContentType } from "@/lib/types";

interface TrendRadarInputProps {
  platform: TrendPlatform;
  setPlatform: (v: TrendPlatform) => void;
  niche: string;
  setNiche: (v: string) => void;
  contentType: TrendContentType;
  setContentType: (v: TrendContentType) => void;
  onSubmit: () => void;
  loading: boolean;
}

const PLATFORMS: TrendPlatform[] = ["Hepsi", "YouTube", "TikTok", "Twitch"];
const CONTENT_TYPES: TrendContentType[] = ["Hepsi", "Shorts", "Video"];

export function TrendRadarInput({
  platform,
  setPlatform,
  niche,
  setNiche,
  contentType,
  setContentType,
  onSubmit,
  loading,
}: TrendRadarInputProps) {
  return (
    <div className="bg-surface-container-lowest rounded-xl p-6 space-y-5">
      {/* Platform Seçimi */}
      <div>
        <label className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-[0.05em] mb-2 block">
          Platform
        </label>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={`px-4 py-2 rounded-xl text-[0.8125rem] font-semibold transition-colors ${
                platform === p
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Niş / Oyun Adı */}
      <div>
        <label className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-[0.05em] mb-2 block">
          Niş / Oyun Adı <span className="font-normal opacity-60">(opsiyonel)</span>
        </label>
        <input
          type="text"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          placeholder="Boş bırakırsan genel gaming trendleri taranır..."
          className="w-full px-4 py-3 bg-surface-container-low rounded-xl text-[0.875rem] text-on-surface placeholder:text-on-surface-variant/50 outline-none focus:ring-2 focus:ring-primary/20 transition-shadow"
        />
      </div>

      {/* İçerik Türü */}
      <div>
        <label className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-[0.05em] mb-2 block">
          İçerik Türü
        </label>
        <div className="flex flex-wrap gap-2">
          {CONTENT_TYPES.map((ct) => (
            <button
              key={ct}
              onClick={() => setContentType(ct)}
              className={`px-4 py-2 rounded-xl text-[0.8125rem] font-semibold transition-colors ${
                contentType === ct
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
              }`}
            >
              {ct}
            </button>
          ))}
        </div>
      </div>

      {/* Submit */}
      <button
        onClick={onSubmit}
        disabled={loading}
        className="w-full py-3.5 rounded-xl font-bold text-[0.9375rem] text-on-primary transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          background: loading ? undefined : "linear-gradient(135deg, var(--color-primary), var(--color-primary-container))",
        }}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
            Trendler taranıyor...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-[18px]">trending_up</span>
            Trendleri Tara
          </span>
        )}
      </button>
    </div>
  );
}
