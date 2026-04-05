"use client";

import { useState, useEffect } from "react";
import type { ContentCalendarItem, ContentType, ContentStatus } from "@/lib/types";

const contentTypes: ContentType[] = ["Video", "Shorts", "Livestream"];
const contentStatuses: ContentStatus[] = ["Fikir", "Hazırlanıyor", "Çekildi", "Yayında"];

interface ContentModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: Omit<ContentCalendarItem, "id" | "createdAt">) => void;
  onDelete?: (id: string) => void;
  initialData?: ContentCalendarItem | null;
  defaultDate?: string; // YYYY-MM-DD
}

export function ContentModal({ open, onClose, onSave, onDelete, initialData, defaultDate }: ContentModalProps) {
  const [title, setTitle] = useState("");
  const [contentType, setContentType] = useState<ContentType>("Video");
  const [gameName, setGameName] = useState("");
  const [status, setStatus] = useState<ContentStatus>("Fikir");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(defaultDate ?? "");

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setContentType(initialData.contentType);
      setGameName(initialData.gameName);
      setStatus(initialData.status);
      setNotes(initialData.notes);
      setDate(initialData.date);
    } else {
      setTitle("");
      setContentType("Video");
      setGameName("");
      setStatus("Fikir");
      setNotes("");
      setDate(defaultDate ?? "");
    }
  }, [initialData, defaultDate, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    onSave({ title: title.trim(), contentType, gameName: gameName.trim(), status, notes: notes.trim(), date });
    onClose();
  };

  const isEdit = !!initialData;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-on-surface/30 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-surface-container-lowest rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-on-surface">
              {isEdit ? "İçerik Düzenle" : "Yeni İçerik Ekle"}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-surface-variant/50 text-on-surface-variant"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Date */}
          <div>
            <label className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em] mb-1.5 block">
              Tarih
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full bg-surface-container-low rounded-xl px-4 py-3 text-[0.875rem] text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Title */}
          <div>
            <label className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em] mb-1.5 block">
              Başlık
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="İçerik başlığı..."
              required
              className="w-full bg-surface-container-low rounded-xl px-4 py-3 text-[0.875rem] text-on-surface placeholder:text-on-surface-variant/50 outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Content Type Chips */}
          <div>
            <label className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em] mb-2 block">
              İçerik Türü
            </label>
            <div className="flex gap-2">
              {contentTypes.map((ct) => (
                <button
                  key={ct}
                  type="button"
                  onClick={() => setContentType(ct)}
                  className={`px-4 py-2 rounded-full text-[0.8125rem] font-medium transition-colors ${
                    contentType === ct
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container-low text-on-surface-variant hover:bg-surface-variant/50"
                  }`}
                >
                  {ct}
                </button>
              ))}
            </div>
          </div>

          {/* Game Name */}
          <div>
            <label className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em] mb-1.5 block">
              Oyun Adı
            </label>
            <input
              type="text"
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              placeholder="Oyun adı (opsiyonel)"
              className="w-full bg-surface-container-low rounded-xl px-4 py-3 text-[0.875rem] text-on-surface placeholder:text-on-surface-variant/50 outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Status Chips */}
          <div>
            <label className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em] mb-2 block">
              Durum
            </label>
            <div className="flex flex-wrap gap-2">
              {contentStatuses.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`px-4 py-2 rounded-full text-[0.8125rem] font-medium transition-colors ${
                    status === s
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container-low text-on-surface-variant hover:bg-surface-variant/50"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em] mb-1.5 block">
              Notlar
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ek notlar (opsiyonel)"
              rows={3}
              className="w-full bg-surface-container-low rounded-xl px-4 py-3 text-[0.875rem] text-on-surface placeholder:text-on-surface-variant/50 outline-none focus:ring-2 focus:ring-primary/20 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-2">
            <div>
              {isEdit && onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(initialData!.id);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 text-[0.8125rem] text-error hover:text-error/80 font-medium transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                  Sil
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-[0.8125rem] font-medium text-on-surface-variant hover:bg-surface-variant/50 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 btn-primary-gradient text-on-primary rounded-xl text-[0.8125rem] font-semibold hover:opacity-90 transition-opacity"
              >
                {isEdit ? "Kaydet" : "Ekle"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
