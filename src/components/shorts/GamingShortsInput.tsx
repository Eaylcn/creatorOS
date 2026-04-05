"use client";

import { useState } from "react";
import { DictionaryPicker } from "@/components/DictionaryPicker";
import type { ShortsGeneratorInputMode, GamingShortsType } from "@/lib/types";

const GAMING_TYPES: GamingShortsType[] = [
  "Komik An",
  "Şok An",
  "Bilgi",
  "Rehber",
  "Nadir Item",
  "Karşılaştırma",
];

interface GamingShortsInputProps {
  inputMode: ShortsGeneratorInputMode;
  onInputModeChange: (m: ShortsGeneratorInputMode) => void;
  transcript: string;
  onTranscriptChange: (v: string) => void;
  videoTitle: string;
  onVideoTitleChange: (v: string) => void;
  videoDescription: string;
  onVideoDescriptionChange: (v: string) => void;
  gameName: string;
  onGameNameChange: (v: string) => void;
  prompt: string;
  onPromptChange: (v: string) => void;
  shortsType: string;
  onShortsTypeChange: (v: string) => void;
  selectedDicts: string[];
  onSelectedDictsChange: (v: string[]) => void;
  notes: string;
  onNotesChange: (v: string) => void;
  webSearchEnabled: boolean;
  onWebSearchToggle: (v: boolean) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export function GamingShortsInput({
  inputMode,
  onInputModeChange,
  transcript,
  onTranscriptChange,
  videoTitle,
  onVideoTitleChange,
  videoDescription,
  onVideoDescriptionChange,
  gameName,
  onGameNameChange,
  prompt,
  onPromptChange,
  shortsType,
  onShortsTypeChange,
  selectedDicts,
  onSelectedDictsChange,
  notes,
  onNotesChange,
  webSearchEnabled,
  onWebSearchToggle,
  onGenerate,
  isGenerating,
}: GamingShortsInputProps) {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fetchLang, setFetchLang] = useState<string | null>(null);

  const handleFetchFromUrl = async () => {
    if (!youtubeUrl.trim()) return;
    setIsFetching(true);
    setFetchError(null);
    setFetchLang(null);

    try {
      const res = await fetch("/api/fetch-transcript", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: youtubeUrl.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFetchError(data.error || "Video bilgileri çekilemedi.");
        return;
      }

      onTranscriptChange(data.transcript);
      if (data.title) onVideoTitleChange(data.title);
      if (data.description) onVideoDescriptionChange(data.description);
      if (data.fallback) {
        setFetchLang(data.lang);
      }
    } catch {
      setFetchError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setIsFetching(false);
    }
  };

  const canGenerate =
    inputMode === "from-video"
      ? transcript.trim().length > 0
      : gameName.trim().length > 0 || prompt.trim().length > 0;

  return (
    <section className="mb-12">
      <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined">sports_esports</span>
          </div>
          <h3 className="text-xl font-bold">Gaming Shorts</h3>
        </div>

        {/* Input Mode Toggle */}
        <div className="bg-surface-container-low p-1 rounded-full flex items-center w-fit mb-6">
          <button
            onClick={() => onInputModeChange("from-video")}
            className={`px-5 py-2 rounded-full text-[0.6875rem] font-bold transition-colors ${
              inputMode === "from-video"
                ? "bg-surface-container-lowest text-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Mevcut Videodan Fikir Çıkar
          </button>
          <button
            onClick={() => onInputModeChange("free")}
            className={`px-5 py-2 rounded-full text-[0.6875rem] font-bold transition-colors ${
              inputMode === "free"
                ? "bg-surface-container-lowest text-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Serbest Fikir
          </button>
        </div>

        {inputMode === "from-video" ? (
          <div className="space-y-4">
            {/* YouTube URL Input */}
            <div>
              <label className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest mb-2 block">
                YouTube URL&apos;si ile Çek
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={youtubeUrl}
                  onChange={(e) => { setYoutubeUrl(e.target.value); setFetchError(null); }}
                  className="flex-1 bg-surface-container-low border-none rounded-xl p-4 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
                  placeholder="https://www.youtube.com/watch?v=... veya youtu.be/..."
                />
                <button
                  onClick={handleFetchFromUrl}
                  disabled={isFetching || !youtubeUrl.trim()}
                  className="bg-primary/10 text-primary px-5 py-3 rounded-xl font-bold text-[0.875rem] hover:bg-primary/20 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                >
                  {isFetching ? (
                    <>
                      Çekiliyor...
                      <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                    </>
                  ) : (
                    <>
                      Bilgileri Çek
                      <span className="material-symbols-outlined text-[18px]">download</span>
                    </>
                  )}
                </button>
              </div>
              {fetchError && (
                <p className="text-[0.75rem] text-error mt-2 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">error</span>
                  {fetchError}
                </p>
              )}
              {fetchLang && !fetchError && (
                <p className="text-[0.75rem] text-yellow-600 mt-2 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">translate</span>
                  Türkçe altyazı bulunamadı, {fetchLang.toUpperCase()} dilinde çekildi.
                </p>
              )}
            </div>

            {/* Fetched title & description (shown after fetch) */}
            {(videoTitle || videoDescription) && (
              <div className="bg-surface-container-low/50 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="material-symbols-outlined text-primary text-[16px]">info</span>
                  <span className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest">Çekilen Video Bilgileri</span>
                </div>
                {videoTitle && (
                  <div>
                    <label className="text-[0.6875rem] font-bold text-on-surface-variant/70 mb-1 block">Başlık</label>
                    <input
                      type="text"
                      value={videoTitle}
                      onChange={(e) => onVideoTitleChange(e.target.value)}
                      className="w-full bg-surface-container-low border-none rounded-xl p-3 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>
                )}
                {videoDescription && (
                  <div>
                    <label className="text-[0.6875rem] font-bold text-on-surface-variant/70 mb-1 block">Açıklama</label>
                    <textarea
                      value={videoDescription}
                      onChange={(e) => onVideoDescriptionChange(e.target.value)}
                      className="w-full bg-surface-container-low border-none rounded-xl p-3 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                      rows={3}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-outline-variant/15" />
              <span className="text-[0.6875rem] text-on-surface-variant/50 font-bold uppercase tracking-widest">veya elle yapıştırın</span>
              <div className="flex-1 h-px bg-outline-variant/15" />
            </div>

            {/* Manual transcript */}
            <textarea
              value={transcript}
              onChange={(e) => onTranscriptChange(e.target.value)}
              className="w-full bg-surface-container-low border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/50 resize-none text-[0.875rem] outline-none"
              placeholder="SBV altyazı içeriğini yapıştırın..."
              rows={4}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <input
              type="text"
              value={gameName}
              onChange={(e) => onGameNameChange(e.target.value)}
              className="w-full bg-surface-container-low border-none rounded-xl p-4 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
              placeholder="Oyun adı (ör: Crimson Desert, Elden Ring)"
            />
            <textarea
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              className="w-full bg-surface-container-low border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/50 resize-none text-[0.875rem] outline-none"
              placeholder="Ne tür bir Shorts istiyorsun? (ör: 'boss fight'ın en iyi anı', 'nadir item buldum')"
              rows={3}
            />
            <div>
              <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-3 uppercase tracking-widest">
                Tür Seçimi
              </p>
              <div className="flex flex-wrap gap-2">
                {GAMING_TYPES.map((type) => (
                  <button
                    key={type}
                    onClick={() => onShortsTypeChange(shortsType === type ? "" : type)}
                    className={`px-4 py-2 rounded-full text-[0.6875rem] font-bold transition-colors ${
                      shortsType === type
                        ? "bg-primary-fixed text-on-primary-fixed-variant"
                        : "bg-surface-container-low text-on-surface-variant hover:bg-primary-fixed hover:text-on-primary-fixed-variant"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Common fields */}
        <div className="space-y-4 mt-4">
          {inputMode === "from-video" && (
            <DictionaryPicker selectedIds={selectedDicts} onChange={onSelectedDictsChange} />
          )}
          <textarea
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            className="w-full bg-surface-container-low border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/50 resize-none text-[0.875rem] outline-none"
            placeholder="Ek notlar (opsiyonel)..."
            rows={2}
          />
        </div>

        <div className="flex items-center justify-between mt-6">
          {/* Web Search Toggle */}
          <button
            type="button"
            onClick={() => onWebSearchToggle(!webSearchEnabled)}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-[0.8125rem] font-semibold transition-colors ${
              webSearchEnabled
                ? "bg-primary/10 text-primary"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-low/80"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">travel_explore</span>
            Web Araştırması
            <span
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                webSearchEnabled ? "bg-primary" : "bg-outline-variant/30"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                  webSearchEnabled ? "translate-x-4" : "translate-x-1"
                }`}
              />
            </span>
          </button>

          <button
            onClick={onGenerate}
            disabled={!canGenerate || isGenerating}
            className="btn-primary-gradient text-on-primary px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                Üretiliyor...
              </>
            ) : (
              <>
                Shorts Fikirleri Üret
                <span className="material-symbols-outlined">rocket_launch</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
