"use client";

import { useState } from "react";
import type { TitleSuggestion } from "@/lib/types";

const badgeColors: Record<string, string> = {
  "Yüksek TO": "bg-green-100 text-green-700",
  "Arama Odaklı": "bg-blue-100 text-blue-700",
  "Merak Boşluğu": "bg-purple-100 text-purple-700",
  "Trend": "bg-orange-100 text-orange-700",
};

interface TitleSuggestionsProps {
  titles: TitleSuggestion[];
}

export function TitleSuggestions({ titles }: TitleSuggestionsProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setSelectedIndex(index);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15] h-full">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary">title</span>
          <h3 className="text-lg font-bold">Başlık Önerileri</h3>
        </div>
      </div>
      <div className="space-y-4">
        {titles.map((title, i) => (
          <button
            key={i}
            onClick={() => handleCopy(title.text, i)}
            className={`w-full text-left group p-4 rounded-xl border transition-all cursor-pointer ${
              selectedIndex === i
                ? "border-primary/30 bg-primary/5"
                : "border-outline-variant/[0.15] hover:border-primary/30 hover:bg-primary/5"
            }`}
          >
            <div className="flex justify-between items-start gap-4">
              <p className="font-semibold text-on-surface leading-snug text-[0.875rem]">
                {title.text}
              </p>
              <span className={`${badgeColors[title.badge] || "bg-gray-100 text-gray-700"} text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider shrink-0`}>
                {title.badge}
              </span>
            </div>
            <div className="mt-2 flex gap-4 text-[0.6875rem] text-on-surface-variant">
              <span>{title.text.length} karakter</span>
              <span>{title.tone}</span>
              {selectedIndex === i && copied && (
                <span className="text-primary font-bold">Kopyalandı!</span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
