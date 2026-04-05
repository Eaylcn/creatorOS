"use client";

import { useState, useEffect, useRef } from "react";

interface Dictionary {
  id: string;
  name: string;
  entries: { wrong: string; correct: string }[];
}

interface DictionaryPickerProps {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}

export function DictionaryPicker({ selectedIds, onChange }: DictionaryPickerProps) {
  const [dictionaries, setDictionaries] = useState<Dictionary[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("creatoros_dictionaries");
      if (raw) setDictionaries(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const toggle = (id: string) => {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((s) => s !== id)
        : [...selectedIds, id]
    );
  };

  const selectedNames = dictionaries
    .filter((d) => selectedIds.includes(d.id))
    .map((d) => d.name);

  if (dictionaries.length === 0) {
    return (
      <div className="bg-surface-container-low rounded-xl p-4 text-[0.8125rem] text-on-surface-variant/60">
        Henüz sözlük oluşturulmadı.{" "}
        <a href="/ayarlar" className="text-primary font-bold hover:underline">
          Ayarlar&apos;dan ekleyin
        </a>
      </div>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full bg-surface-container-low rounded-xl p-4 text-left text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none flex items-center justify-between"
      >
        <span className={selectedNames.length > 0 ? "text-on-surface" : "text-on-surface-variant/50"}>
          {selectedNames.length > 0 ? selectedNames.join(", ") : "Sözlük seçin (opsiyonel)..."}
        </span>
        <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
          {open ? "expand_less" : "expand_more"}
        </span>
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-surface-container-lowest rounded-xl shadow-lg border border-outline-variant/[0.15] z-20 max-h-48 overflow-y-auto">
          {dictionaries.map((dict) => (
            <button
              key={dict.id}
              type="button"
              onClick={() => toggle(dict.id)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-variant/30 transition-colors text-left"
            >
              <span
                className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                  selectedIds.includes(dict.id)
                    ? "bg-primary border-primary"
                    : "border-outline-variant"
                }`}
              >
                {selectedIds.includes(dict.id) && (
                  <span className="material-symbols-outlined text-on-primary text-[14px]">check</span>
                )}
              </span>
              <span className="text-[0.875rem] text-on-surface font-medium">{dict.name}</span>
              <span className="text-[0.6875rem] text-on-surface-variant ml-auto">
                {dict.entries.length} kayıt
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Get dictionary entries by IDs from localStorage */
export function getDictionaryEntries(ids: string[]): { wrong: string; correct: string }[] {
  if (typeof window === "undefined" || ids.length === 0) return [];
  try {
    const raw = localStorage.getItem("creatoros_dictionaries");
    if (!raw) return [];
    const dicts: Dictionary[] = JSON.parse(raw);
    return dicts
      .filter((d) => ids.includes(d.id))
      .flatMap((d) => d.entries);
  } catch {
    return [];
  }
}
