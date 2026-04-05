"use client";

import { useState } from "react";
import type { DescriptionSuggestion } from "@/lib/types";

interface DescriptionSectionProps {
  descriptions: DescriptionSuggestion[];
}

export function DescriptionSection({ descriptions }: DescriptionSectionProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const desc = descriptions[selectedIndex];

  const fullDescription = `${desc.hook}\n\n${desc.summary}\n\n${desc.niche}\n\n${desc.chapters.map((c) => `${c.time} ${c.label}`).join("\n")}\n\n${desc.hashtags.join(" ")}`;

  const handleCopyAll = () => {
    navigator.clipboard.writeText(fullDescription);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary">description</span>
          <h3 className="text-lg font-bold">Açıklama Önerileri</h3>
        </div>
        <div className="flex gap-2 items-center">
          {/* Description Toggle */}
          <div className="bg-surface-container-low p-1 rounded-full flex mr-2">
            {descriptions.map((d, i) => (
              <button
                key={i}
                onClick={() => setSelectedIndex(i)}
                className={`px-4 py-1.5 rounded-full text-[0.6875rem] font-bold transition-colors ${
                  selectedIndex === i
                    ? "bg-surface-container-lowest text-primary shadow-sm"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleCopyAll}
            className="bg-surface-container-high px-4 py-2 rounded-lg text-[0.6875rem] font-bold hover:bg-surface-container-highest transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]">
              {copied ? "check" : "content_copy"}
            </span>
            {copied ? "Kopyalandı!" : "Tümünü Kopyala"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          {/* Hook */}
          <div>
            <h4 className="text-[0.6875rem] font-black text-on-surface-variant/60 uppercase tracking-widest mb-3">
              Hook &amp; Özet
            </h4>
            <div className="bg-surface-container-low p-4 rounded-xl text-[0.875rem] leading-relaxed border-l-4 border-primary">
              {desc.hook}
            </div>
          </div>

          {/* Summary */}
          <div>
            <h4 className="text-[0.6875rem] font-black text-on-surface-variant/60 uppercase tracking-widest mb-3">
              Video Özeti
            </h4>
            <p className="text-[0.875rem] text-on-surface-variant leading-relaxed whitespace-pre-line">
              {desc.summary}
            </p>
          </div>

          {/* Niche Info */}
          <div>
            <h4 className="text-[0.6875rem] font-black text-on-surface-variant/60 uppercase tracking-widest mb-3">
              Niş Bilgi
            </h4>
            <div className="bg-tertiary-fixed/30 p-4 rounded-xl text-[0.875rem] leading-relaxed border-l-4 border-tertiary">
              {desc.niche}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Chapters */}
          <div>
            <h4 className="text-[0.6875rem] font-black text-on-surface-variant/60 uppercase tracking-widest mb-3">
              Bölümler (Chapters)
            </h4>
            <ul className="space-y-2 text-[0.875rem]">
              {desc.chapters.map((ch, i) => (
                <li key={i} className="flex gap-3">
                  <span className="text-primary font-bold w-12">{ch.time}</span>
                  <span className="text-on-surface-variant">{ch.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Hashtags */}
          <div>
            <h4 className="text-[0.6875rem] font-black text-on-surface-variant/60 uppercase tracking-widest mb-3">
              Hashtagler
            </h4>
            <div className="flex flex-wrap gap-2">
              {desc.hashtags.map((tag, i) => (
                <span
                  key={i}
                  className="bg-surface-container-high px-3 py-1.5 rounded-full text-[0.6875rem] font-medium text-on-surface-variant"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
