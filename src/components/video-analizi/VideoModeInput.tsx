"use client";

import { useState, useEffect } from "react";
import { DictionaryPicker } from "@/components/DictionaryPicker";

interface SavedNote {
  id: string;
  name: string;
  content: string;
}

interface VideoModeInputProps {
  transcript: string;
  onTranscriptChange: (value: string) => void;
  game: string;
  onGameChange: (value: string) => void;
  episode: string;
  onEpisodeChange: (value: string) => void;
  selectedDicts: string[];
  onSelectedDictsChange: (ids: string[]) => void;
  notes: string;
  onNotesChange: (value: string) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export function VideoModeInput({
  transcript,
  onTranscriptChange,
  game,
  onGameChange,
  episode,
  onEpisodeChange,
  selectedDicts,
  onSelectedDictsChange,
  notes,
  onNotesChange,
  onAnalyze,
  isAnalyzing,
}: VideoModeInputProps) {
  const charCount = transcript.length;
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fetchLang, setFetchLang] = useState<string | null>(null);
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>([]);
  const [showNotePicker, setShowNotePicker] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("creatoros_saved_notes");
      if (raw) setSavedNotes(JSON.parse(raw));
    } catch { /* empty */ }
  }, []);

  const handleFetchTranscript = async () => {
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
        setFetchError(data.error || "Altyazı çekilemedi.");
        return;
      }

      onTranscriptChange(data.transcript);
      if (data.fallback) {
        setFetchLang(data.lang);
      }
    } catch {
      setFetchError("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <section className="mb-12">
      <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined">auto_awesome</span>
          </div>
          <h3 className="text-xl font-bold">Video Detaylarını Girin</h3>
        </div>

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
                onClick={handleFetchTranscript}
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
                    Altyazıyı Çek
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

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-outline-variant/15" />
            <span className="text-[0.6875rem] text-on-surface-variant/50 font-bold uppercase tracking-widest">veya elle yapıştırın</span>
            <div className="flex-1 h-px bg-outline-variant/15" />
          </div>

          {/* SBV Transcript */}
          <div className="relative">
            <textarea
              value={transcript}
              onChange={(e) => onTranscriptChange(e.target.value)}
              className="w-full bg-surface-container-low border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/50 resize-none text-[0.875rem] outline-none"
              placeholder="SBV altyazı içeriğini buraya yapıştırın..."
              rows={5}
            />
            <span className="absolute bottom-3 right-4 text-[0.6875rem] text-on-surface-variant/60">
              {charCount} karakter
            </span>
          </div>

          {/* Game Name (text) + Episode */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={game}
              onChange={(e) => onGameChange(e.target.value)}
              className="bg-surface-container-low border-none rounded-xl p-4 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
              placeholder="Oyun adı (ör: Crimson Desert)"
            />
            <input
              type="text"
              value={episode}
              onChange={(e) => onEpisodeChange(e.target.value)}
              className="bg-surface-container-low border-none rounded-xl p-4 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
              placeholder="Bölüm numarası (ör: 5)"
            />
          </div>

          {/* Dictionary Picker */}
          <DictionaryPicker selectedIds={selectedDicts} onChange={onSelectedDictsChange} />

          {/* Additional Notes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest">
                Ek Notlar (opsiyonel)
              </label>
              {savedNotes.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => setShowNotePicker(!showNotePicker)}
                    className="text-[0.75rem] font-bold text-primary hover:text-primary-container transition-colors flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">sticky_note_2</span>
                    Kayıtlı Notlar
                    <span className="material-symbols-outlined text-[14px]">
                      {showNotePicker ? "expand_less" : "expand_more"}
                    </span>
                  </button>
                  {showNotePicker && (
                    <div className="absolute right-0 top-full mt-1 z-20 bg-surface-container-lowest rounded-xl shadow-lg border border-outline-variant/[0.15] p-2 min-w-[240px] max-h-[200px] overflow-y-auto">
                      {savedNotes.map((sn) => (
                        <button
                          key={sn.id}
                          onClick={() => {
                            const separator = notes.trim() ? "\n" : "";
                            onNotesChange(notes + separator + sn.content);
                            setShowNotePicker(false);
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-variant/30 transition-colors"
                        >
                          <div className="text-[0.8125rem] font-medium text-on-surface">{sn.name}</div>
                          <div className="text-[0.6875rem] text-on-surface-variant/60 truncate">{sn.content.slice(0, 50)}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <textarea
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              className="w-full bg-surface-container-low border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/50 resize-none text-[0.875rem] outline-none"
              placeholder="Ek notlar (opsiyonel)..."
              rows={2}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-between items-center">
            <div className="flex gap-2 flex-wrap">
              {charCount > 0 && (
                <span className="bg-primary-fixed text-on-primary-fixed-variant px-3 py-1 rounded-full text-[0.6875rem] font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">history_edu</span>
                  Altyazı algılandı
                </span>
              )}
              {selectedDicts.length > 0 && (
                <span className="bg-primary-fixed text-on-primary-fixed-variant px-3 py-1 rounded-full text-[0.6875rem] font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">spellcheck</span>
                  {selectedDicts.length} sözlük aktif
                </span>
              )}
            </div>
            <button
              onClick={onAnalyze}
              disabled={isAnalyzing || charCount === 0}
              className="btn-primary-gradient text-on-primary px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  Analiz ediliyor...
                  <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                </>
              ) : (
                <>
                  Analiz Et
                  <span className="material-symbols-outlined">rocket_launch</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
