"use client";

import { useState, useEffect } from "react";
import { DictionaryPicker } from "@/components/DictionaryPicker";

interface SavedNote {
  id: string;
  name: string;
  content: string;
}

interface ShortsModeInputProps {
  title: string;
  onTitleChange: (v: string) => void;
  description: string;
  onDescriptionChange: (v: string) => void;
  transcript: string;
  onTranscriptChange: (v: string) => void;
  game: string;
  onGameChange: (v: string) => void;
  selectedDicts: string[];
  onSelectedDictsChange: (v: string[]) => void;
  notes: string;
  onNotesChange: (v: string) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export function ShortsModeInput({
  title,
  onTitleChange,
  description,
  onDescriptionChange,
  transcript,
  onTranscriptChange,
  game,
  onGameChange,
  selectedDicts,
  onSelectedDictsChange,
  notes,
  onNotesChange,
  onAnalyze,
  isAnalyzing,
}: ShortsModeInputProps) {
  const hasContent = title.length > 0 || transcript.length > 0;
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
            <span className="material-symbols-outlined">slow_motion_video</span>
          </div>
          <div>
            <h3 className="text-xl font-bold">Shorts Analizi</h3>
            <p className="text-[0.6875rem] text-on-surface-variant mt-0.5">
              Mevcut Shorts&apos;unuzu uçtan uca analiz edin
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* YouTube URL Input */}
          <div>
            <label className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest mb-2 block">
              YouTube URL&apos;si ile Transkript Çek
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={youtubeUrl}
                onChange={(e) => { setYoutubeUrl(e.target.value); setFetchError(null); }}
                className="flex-1 bg-surface-container-low border-none rounded-xl p-4 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
                placeholder="https://www.youtube.com/shorts/... veya youtu.be/..."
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
            <span className="text-[0.6875rem] text-on-surface-variant/50 font-bold uppercase tracking-widest">veya bilgileri girin</span>
            <div className="flex-1 h-px bg-outline-variant/15" />
          </div>

          {/* Shorts Title */}
          <div>
            <label className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest mb-2 block">
              Shorts Başlığı
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              className="w-full bg-surface-container-low border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/50 text-[0.875rem] outline-none"
              placeholder="Shorts başlığınızı girin..."
            />
            <div className="flex justify-end mt-1">
              <span className="text-[0.6875rem] text-on-surface-variant/60">{title.length} karakter</span>
            </div>
          </div>

          {/* Shorts Description */}
          <div>
            <label className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest mb-2 block">
              Shorts Açıklaması
            </label>
            <textarea
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              className="w-full bg-surface-container-low border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/50 resize-none text-[0.875rem] outline-none"
              placeholder="Shorts açıklamasını girin (hashtag'ler dahil)..."
              rows={3}
            />
          </div>

          {/* Shorts Transcript */}
          <div>
            <label className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest mb-2 block">
              Transkript / SBV
            </label>
            <div className="relative">
              <textarea
                value={transcript}
                onChange={(e) => onTranscriptChange(e.target.value)}
                className="w-full bg-surface-container-low border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/50 resize-none text-[0.875rem] outline-none"
                placeholder="Shorts'taki konuşma metnini veya SBV altyazısını yapıştırın..."
                rows={4}
              />
              <span className="absolute bottom-3 right-4 text-[0.6875rem] text-on-surface-variant/60">
                {transcript.length} karakter
              </span>
            </div>
          </div>

          {/* Game Name + Dictionary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest mb-2 block">
                Oyun Adı (opsiyonel)
              </label>
              <input
                type="text"
                value={game}
                onChange={(e) => onGameChange(e.target.value)}
                className="w-full bg-surface-container-low border-none rounded-xl p-4 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
                placeholder="Oyun adı (ör: Crimson Desert)"
              />
            </div>
            <div>
              <label className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest mb-2 block">
                Sözlük (opsiyonel)
              </label>
              <DictionaryPicker selectedIds={selectedDicts} onChange={onSelectedDictsChange} />
            </div>
          </div>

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
              placeholder="Bu Shorts hakkında eklemek istediğiniz notlar..."
              rows={2}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-between items-center pt-2">
            <div className="flex gap-2 flex-wrap">
              {title.length > 0 && (
                <span className="bg-primary-fixed text-on-primary-fixed-variant px-3 py-1 rounded-full text-[0.6875rem] font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">title</span>
                  Başlık girildi
                </span>
              )}
              {description.length > 0 && (
                <span className="bg-primary-fixed text-on-primary-fixed-variant px-3 py-1 rounded-full text-[0.6875rem] font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">description</span>
                  Açıklama girildi
                </span>
              )}
              {transcript.length > 0 && (
                <span className="bg-primary-fixed text-on-primary-fixed-variant px-3 py-1 rounded-full text-[0.6875rem] font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">history_edu</span>
                  Transkript girildi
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
              disabled={isAnalyzing || !hasContent}
              className="btn-primary-gradient text-on-primary px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  Analiz ediliyor...
                  <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                </>
              ) : (
                <>
                  Shorts&apos;u Analiz Et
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
