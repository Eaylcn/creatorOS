"use client";

import { useState, useEffect, useRef } from "react";
import { VideoModeInput } from "@/components/video-analizi/VideoModeInput";
import { VideoModeResults } from "@/components/video-analizi/VideoModeResults";
import { ShortsModeInput } from "@/components/video-analizi/ShortsModeInput";
import { ShortsModeResults } from "@/components/video-analizi/ShortsModeResults";
import { getDictionaryEntries } from "@/components/DictionaryPicker";
import { useHistory } from "@/components/HistoryContext";
import type { VideoAnalysisResponse, ShortsAnalysisResponse } from "@/lib/types";

type Mode = "video" | "shorts";

export default function VideoAnaliziPage() {
  const [mode, setMode] = useState<Mode>("video");

  // Video mode input state (lifted)
  const [transcript, setTranscript] = useState("");
  const [game, setGame] = useState("");
  const [episode, setEpisode] = useState("");
  const [selectedDicts, setSelectedDicts] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  // Shorts mode input state (lifted)
  const [shortsTitle, setShortsTitle] = useState("");
  const [shortsDescription, setShortsDescription] = useState("");
  const [shortsTranscript, setShortsTranscript] = useState("");
  const [shortsGame, setShortsGame] = useState("");
  const [shortsDicts, setShortsDicts] = useState<string[]>([]);
  const [shortsNotes, setShortsNotes] = useState("");

  // Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [videoResults, setVideoResults] = useState<VideoAnalysisResponse | null>(null);
  const [shortsResults, setShortsResults] = useState<ShortsAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // History context
  const { addRecord, consumePendingRecord, pendingRecord } = useHistory();

  // Input collapse state
  const [inputCollapsed, setInputCollapsed] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const hasResults = (mode === "video" && videoResults) || (mode === "shorts" && shortsResults);

  // Consume pending record from history navigation
  useEffect(() => {
    const record = consumePendingRecord(["video", "shorts"]);
    if (!record) return;

    if (record.mode === "video") {
      setMode("video");
      setVideoResults(record.result as VideoAnalysisResponse);
      setGame(record.gameName);
      setEpisode(record.episode);
    } else {
      setMode("shorts");
      setShortsResults(record.result as ShortsAnalysisResponse);
      setShortsGame(record.gameName);
    }
    setError(null);
    setInputCollapsed(true);
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }, [pendingRecord, consumePendingRecord]);

  // Auto-collapse input & scroll to results when results arrive
  useEffect(() => {
    if (hasResults && !isAnalyzing) {
      setInputCollapsed(true);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [videoResults, shortsResults, hasResults, isAnalyzing]);

  // Expand input when mode changes
  const handleModeChange = (newMode: Mode) => {
    setMode(newMode);
    setInputCollapsed(false);
    setError(null);
  };

  const handleNewAnalysis = () => {
    setInputCollapsed(false);
    setVideoResults(null);
    setShortsResults(null);
    setError(null);
  };

  const handleVideoAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    setVideoResults(null);

    try {
      const dictionaryEntries = getDictionaryEntries(selectedDicts);
      let socialLinks: Record<string, string> = {};
      let customLinks: { id: string; title: string; url: string }[] = [];
      try {
        const raw = localStorage.getItem("creatoros_social_links");
        if (raw) socialLinks = JSON.parse(raw);
      } catch {}
      try {
        const raw = localStorage.getItem("creatoros_custom_links");
        if (raw) customLinks = JSON.parse(raw);
      } catch {}

      const res = await fetch("/api/analyze-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript,
          gameName: game,
          episode,
          dictionaryEntries,
          notes,
          socialLinks,
          customLinks,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Bir hata oluştu.");
        return;
      }

      const result = data as VideoAnalysisResponse;
      setVideoResults(result);

      addRecord({ gameName: game, episode, mode: "video", result });
    } catch {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleShortsAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    setShortsResults(null);

    try {
      const dictionaryEntries = getDictionaryEntries(shortsDicts);

      const res = await fetch("/api/analyze-shorts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: shortsTitle,
          description: shortsDescription,
          transcript: shortsTranscript,
          gameName: shortsGame,
          dictionaryEntries,
          notes: shortsNotes,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Bir hata oluştu.");
        return;
      }

      const result = data as ShortsAnalysisResponse;
      setShortsResults(result);

      addRecord({ gameName: shortsGame, episode: "", mode: "shorts", result });
    } catch {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header & Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <h2 className="text-[2.5rem] font-extrabold tracking-tight text-on-surface mb-2 leading-tight">
            Video Analizi
          </h2>
          <p className="text-on-surface-variant font-medium text-[0.875rem]">
            AI destekli metadata optimizasyonu ile içerik stratejinizi güçlendirin.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {hasResults && inputCollapsed && (
            <button
              onClick={handleNewAnalysis}
              className="bg-primary/10 text-primary px-4 py-2 rounded-xl text-[0.8125rem] font-bold hover:bg-primary/20 transition-colors flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Yeni Analiz
            </button>
          )}
          <div className="bg-surface-container-low p-1 rounded-full flex items-center">
            <button
              onClick={() => handleModeChange("video")}
              className={`px-6 py-2 rounded-full text-sm font-bold transition-colors ${
                mode === "video"
                  ? "bg-surface-container-lowest text-primary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              Video
            </button>
            <button
              onClick={() => handleModeChange("shorts")}
              className={`px-6 py-2 rounded-full text-sm font-bold transition-colors ${
                mode === "shorts"
                  ? "bg-surface-container-lowest text-primary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              Reels / Shorts
            </button>
          </div>
        </div>
      </div>

      {/* Input Section — collapsible */}
      {!inputCollapsed && (
        mode === "video" ? (
          <VideoModeInput
            transcript={transcript}
            onTranscriptChange={setTranscript}
            game={game}
            onGameChange={setGame}
            episode={episode}
            onEpisodeChange={setEpisode}
            selectedDicts={selectedDicts}
            onSelectedDictsChange={setSelectedDicts}
            notes={notes}
            onNotesChange={setNotes}
            onAnalyze={handleVideoAnalyze}
            isAnalyzing={isAnalyzing}
          />
        ) : (
          <ShortsModeInput
            title={shortsTitle}
            onTitleChange={setShortsTitle}
            description={shortsDescription}
            onDescriptionChange={setShortsDescription}
            transcript={shortsTranscript}
            onTranscriptChange={setShortsTranscript}
            game={shortsGame}
            onGameChange={setShortsGame}
            selectedDicts={shortsDicts}
            onSelectedDictsChange={setShortsDicts}
            notes={shortsNotes}
            onNotesChange={setShortsNotes}
            onAnalyze={handleShortsAnalyze}
            isAnalyzing={isAnalyzing}
          />
        )
      )}

      {/* Collapsed input summary */}
      {inputCollapsed && hasResults && (
        <div className="mb-8 bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-outline-variant/[0.15] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-[20px]">
              {mode === "video" ? "movie" : "slow_motion_video"}
            </span>
            <div>
              <p className="text-[0.875rem] font-semibold text-on-surface">
                {mode === "video" ? (game || "Video") + (episode ? ` — Bölüm ${episode}` : "") : (shortsGame || "Shorts") + (shortsTitle ? ` — ${shortsTitle}` : "")}
              </p>
              <p className="text-[0.6875rem] text-on-surface-variant">Analiz tamamlandı</p>
            </div>
          </div>
          <button
            onClick={() => setInputCollapsed(false)}
            className="text-primary text-[0.8125rem] font-bold hover:bg-primary/10 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">edit</span>
            Düzenle
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-8 bg-error-container/30 border border-error/20 rounded-xl p-4 flex items-center gap-3">
          <span className="material-symbols-outlined text-error">error</span>
          <p className="text-on-error-container text-[0.875rem]">{error}</p>
        </div>
      )}

      {/* Results Section */}
      <div ref={resultsRef}>
        {mode === "video" && videoResults && (
          <VideoModeResults data={videoResults} />
        )}
        {mode === "shorts" && shortsResults && (
          <ShortsModeResults data={shortsResults} />
        )}
      </div>

      {/* Footer */}
      <div className="mt-12 flex items-center justify-between text-on-surface-variant text-[0.6875rem] border-t border-outline-variant/10 pt-8 pb-12">
        <div className="flex gap-8">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              bolt
            </span>
            Claude AI ile desteklenmektedir
          </span>
        </div>
      </div>
    </div>
  );
}
