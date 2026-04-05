"use client";

import { useState, useRef, useEffect } from "react";
import { GamingShortsInput } from "@/components/shorts/GamingShortsInput";
import { VibeCodingShortsInput } from "@/components/shorts/VibeCodingShortsInput";
import { ShortsGeneratorResults } from "@/components/shorts/ShortsGeneratorResults";
import { getDictionaryEntries } from "@/components/DictionaryPicker";
import { useHistory } from "@/components/HistoryContext";
import type {
  ShortsGeneratorSubMode,
  ShortsGeneratorInputMode,
  ShortsGeneratorResponse,
  Project,
} from "@/lib/types";
import type { ShortsGeneratorHistorySubMode } from "@/lib/analysis-history";

export default function ShortsGeneratorPage() {
  const { addRecord, consumePendingRecord, pendingRecord } = useHistory();
  const [subMode, setSubMode] = useState<ShortsGeneratorSubMode>("gaming");

  // Gaming state
  const [inputMode, setInputMode] = useState<ShortsGeneratorInputMode>("free");
  const [gamingTranscript, setGamingTranscript] = useState("");
  const [gamingVideoTitle, setGamingVideoTitle] = useState("");
  const [gamingVideoDescription, setGamingVideoDescription] = useState("");
  const [gamingGameName, setGamingGameName] = useState("");
  const [gamingPrompt, setGamingPrompt] = useState("");
  const [gamingShortsType, setGamingShortsType] = useState("");
  const [gamingDicts, setGamingDicts] = useState<string[]>([]);
  const [gamingNotes, setGamingNotes] = useState("");

  // VibeCoding state
  const [vibeProjectName, setVibeProjectName] = useState("");
  const [vibePrompt, setVibePrompt] = useState("");
  const [vibeShortsType, setVibeShortsType] = useState("");
  const [vibeNotes, setVibeNotes] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Web search state (shared)
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<ShortsGeneratorResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inputCollapsed, setInputCollapsed] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Auto-collapse + scroll on results
  useEffect(() => {
    if (results && !isGenerating) {
      setInputCollapsed(true);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [results, isGenerating]);

  // Consume trend-to-shorts transfer data
  useEffect(() => {
    try {
      const raw = localStorage.getItem("creatoros_trend_to_shorts");
      if (!raw) return;
      const data = JSON.parse(raw);
      localStorage.removeItem("creatoros_trend_to_shorts");

      // Pre-fill gaming free mode with trend data
      setSubMode("gaming");
      setInputMode("free");
      setGamingGameName(data.gameName || "");
      setGamingPrompt(data.prompt || "");
      setWebSearchEnabled(true); // Trend'den geldiği için web search açık
      setInputCollapsed(false);
      setResults(null);
      setError(null);
    } catch {
      // ignore parse errors
    }
  }, []);

  // Consume pending record from history navigation
  useEffect(() => {
    const record = consumePendingRecord(["shorts-generator"]);
    if (!record) return;

    const data = record.result as ShortsGeneratorResponse;
    setResults(data);
    setError(null);

    // Restore sub-mode from record
    if (record.subMode === "gaming-video") {
      setSubMode("gaming");
      setInputMode("from-video");
      setGamingGameName(record.gameName || "");
    } else if (record.subMode === "gaming-free") {
      setSubMode("gaming");
      setInputMode("free");
      setGamingGameName(record.gameName || "");
    } else if (record.subMode === "vibecoding") {
      setSubMode("vibecoding");
      setVibeProjectName(record.gameName || "");
    }

    setInputCollapsed(true);
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }, [pendingRecord, consumePendingRecord]);

  const handleSubModeChange = (newMode: ShortsGeneratorSubMode) => {
    setSubMode(newMode);
    setInputCollapsed(false);
    setError(null);
  };

  const handleNewGeneration = () => {
    setInputCollapsed(false);
    setResults(null);
    setError(null);
  };

  const handleGamingGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    setResults(null);

    try {
      const dictionaryEntries = getDictionaryEntries(gamingDicts);

      const currentSubMode: ShortsGeneratorHistorySubMode =
        inputMode === "from-video" ? "gaming-video" : "gaming-free";

      const res = await fetch("/api/generate-shorts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subMode: "gaming",
          transcript: inputMode === "from-video" ? gamingTranscript : undefined,
          videoTitle: inputMode === "from-video" ? gamingVideoTitle : undefined,
          videoDescription: inputMode === "from-video" ? gamingVideoDescription : undefined,
          gameName: gamingGameName,
          prompt: gamingPrompt,
          shortsType: gamingShortsType,
          dictionaryEntries,
          notes: gamingNotes,
          webSearchEnabled,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Bir hata oluştu.");
        return;
      }

      const result = data as ShortsGeneratorResponse;
      setResults(result);
      addRecord({
        gameName: gamingGameName || gamingShortsType || "Gaming Shorts",
        episode: "",
        mode: "shorts-generator",
        subMode: currentSubMode,
        result,
      });
    } catch {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVibeGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    setResults(null);

    try {
      const res = await fetch("/api/generate-shorts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subMode: "vibecoding",
          projectName: vibeProjectName,
          projectDescription: selectedProject?.description,
          projectStory: selectedProject?.story,
          projectMechanics: selectedProject?.mechanics,
          projectUniqueMechanics: selectedProject?.uniqueMechanics,
          projectDevStage: selectedProject?.devStage,
          prompt: vibePrompt,
          shortsType: vibeShortsType,
          dictionaryEntries: [],
          notes: vibeNotes,
          webSearchEnabled,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Bir hata oluştu.");
        return;
      }

      const result = data as ShortsGeneratorResponse;
      setResults(result);
      addRecord({
        gameName: vibeProjectName || vibeShortsType || "VibeCoding Shorts",
        episode: "",
        mode: "shorts-generator",
        subMode: "vibecoding",
        result,
      });
    } catch {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setIsGenerating(false);
    }
  };

  const summaryText =
    subMode === "gaming"
      ? (gamingGameName || "Gaming Shorts") + (gamingShortsType ? ` — ${gamingShortsType}` : "")
      : (vibeProjectName || "VibeCoding Shorts") + (vibeShortsType ? ` — ${vibeShortsType}` : "");

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <h2 className="text-[2.5rem] font-extrabold tracking-tight text-on-surface mb-2 leading-tight">
            Shorts Generator
          </h2>
          <p className="text-on-surface-variant font-medium text-[0.875rem]">
            Sıfırdan Shorts fikri üretin ve senaryo oluşturun.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {results && inputCollapsed && (
            <button
              onClick={handleNewGeneration}
              className="bg-primary/10 text-primary px-4 py-2 rounded-xl text-[0.8125rem] font-bold hover:bg-primary/20 transition-colors flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Yeni Üretim
            </button>
          )}
          <div className="bg-surface-container-low p-1 rounded-full flex items-center">
            <button
              onClick={() => handleSubModeChange("gaming")}
              className={`px-6 py-2 rounded-full text-sm font-bold transition-colors ${
                subMode === "gaming"
                  ? "bg-surface-container-lowest text-primary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              Gaming Shorts
            </button>
            <button
              onClick={() => handleSubModeChange("vibecoding")}
              className={`px-6 py-2 rounded-full text-sm font-bold transition-colors ${
                subMode === "vibecoding"
                  ? "bg-surface-container-lowest text-primary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              VibeCoding Shorts
            </button>
          </div>
        </div>
      </div>

      {/* Input Section — collapsible */}
      {!inputCollapsed &&
        (subMode === "gaming" ? (
          <GamingShortsInput
            inputMode={inputMode}
            onInputModeChange={setInputMode}
            transcript={gamingTranscript}
            onTranscriptChange={setGamingTranscript}
            videoTitle={gamingVideoTitle}
            onVideoTitleChange={setGamingVideoTitle}
            videoDescription={gamingVideoDescription}
            onVideoDescriptionChange={setGamingVideoDescription}
            gameName={gamingGameName}
            onGameNameChange={setGamingGameName}
            prompt={gamingPrompt}
            onPromptChange={setGamingPrompt}
            shortsType={gamingShortsType}
            onShortsTypeChange={setGamingShortsType}
            selectedDicts={gamingDicts}
            onSelectedDictsChange={setGamingDicts}
            notes={gamingNotes}
            onNotesChange={setGamingNotes}
            webSearchEnabled={webSearchEnabled}
            onWebSearchToggle={setWebSearchEnabled}
            onGenerate={handleGamingGenerate}
            isGenerating={isGenerating}
          />
        ) : (
          <VibeCodingShortsInput
            projectName={vibeProjectName}
            onProjectNameChange={setVibeProjectName}
            prompt={vibePrompt}
            onPromptChange={setVibePrompt}
            shortsType={vibeShortsType}
            onShortsTypeChange={setVibeShortsType}
            notes={vibeNotes}
            onNotesChange={setVibeNotes}
            webSearchEnabled={webSearchEnabled}
            onWebSearchToggle={setWebSearchEnabled}
            selectedProject={selectedProject}
            onProjectSelect={setSelectedProject}
            onGenerate={handleVibeGenerate}
            isGenerating={isGenerating}
          />
        ))}

      {/* Collapsed input summary */}
      {inputCollapsed && results && (
        <div className="mb-8 bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-outline-variant/[0.15] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-[20px]">
              {subMode === "gaming" ? "sports_esports" : "code"}
            </span>
            <div>
              <p className="text-[0.875rem] font-semibold text-on-surface">{summaryText}</p>
              <p className="text-[0.6875rem] text-on-surface-variant">3 Shorts fikri üretildi</p>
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
        {results && <ShortsGeneratorResults data={results} />}
      </div>

      {/* Footer */}
      <div className="mt-12 flex items-center justify-between text-on-surface-variant text-[0.6875rem] border-t border-outline-variant/10 pt-8 pb-12">
        <div className="flex gap-8">
          <span className="flex items-center gap-1">
            <span
              className="material-symbols-outlined text-[14px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              bolt
            </span>
            Claude AI ile desteklenmektedir
          </span>
        </div>
      </div>
    </div>
  );
}
