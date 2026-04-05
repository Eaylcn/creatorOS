"use client";

import { useState } from "react";
import type { ShortsGeneratorResponse, ShortsIdea } from "@/lib/types";

interface ShortsGeneratorResultsProps {
  data: ShortsGeneratorResponse;
}

export function ShortsGeneratorResults({ data }: ShortsGeneratorResultsProps) {
  return (
    <div className="space-y-8">
      {(data.ideas || []).map((idea, index) => (
        <ShortsIdeaCard key={index} idea={idea} index={index} />
      ))}
    </div>
  );
}

function ShortsIdeaCard({ idea, index }: { idea: ShortsIdea; index: number }) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [scenarioOpen, setScenarioOpen] = useState(false);

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const handleCopyAll = () => {
    const full = [
      `Başlık: ${idea.title || ""}`,
      `Hook: ${idea.hook || ""}`,
      `Açıklama: ${idea.description || ""}`,
      `CTA: ${idea.cta || ""}`,
      `Hashtag'ler: ${(idea.hashtags || []).join(" ")}`,
      "",
      "Senaryo:",
      ...(idea.scenario || []).map(
        (s) => `[${s.timeRange}] Görsel: ${s.visual} | Ses: ${s.audio}${s.text ? ` | Metin: ${s.text}` : ""}${s.effect ? ` | Efekt: ${s.effect}` : ""}`
      ),
    ].join("\n");
    handleCopy(full, "all");
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[0.875rem] font-bold">
            {index + 1}
          </div>
          <h3 className="text-lg font-bold text-on-surface">Shorts Fikri #{index + 1}</h3>
        </div>
        <button
          onClick={handleCopyAll}
          className="text-on-surface-variant hover:text-primary text-[0.75rem] font-bold flex items-center gap-1 transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">
            {copiedField === "all" ? "check" : "content_copy"}
          </span>
          {copiedField === "all" ? "Kopyalandı" : "Tümünü Kopyala"}
        </button>
      </div>

      {/* Title */}
      <div className="mb-5">
        <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-2 uppercase tracking-widest">
          Başlık
        </p>
        <div className="flex items-center gap-2">
          <p className="text-on-surface font-semibold text-[0.9375rem] flex-1">{idea.title || ""}</p>
          <button
            onClick={() => handleCopy(idea.title || "", "title")}
            className="text-on-surface-variant hover:text-primary transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">
              {copiedField === "title" ? "check" : "content_copy"}
            </span>
          </button>
        </div>
      </div>

      {/* Hook */}
      <div className="mb-5">
        <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-2 uppercase tracking-widest">
          Hook Cümlesi
        </p>
        <div className="bg-primary/5 rounded-lg p-3 flex items-start gap-2">
          <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">record_voice_over</span>
          <p className="text-on-surface text-[0.875rem] flex-1">{idea.hook || ""}</p>
          <button
            onClick={() => handleCopy(idea.hook || "", "hook")}
            className="text-on-surface-variant hover:text-primary transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">
              {copiedField === "hook" ? "check" : "content_copy"}
            </span>
          </button>
        </div>
      </div>

      {/* Description */}
      <div className="mb-5">
        <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-2 uppercase tracking-widest">
          Açıklama
        </p>
        <div className="flex items-start gap-2">
          <p className="text-on-surface text-[0.875rem] flex-1 whitespace-pre-wrap">{idea.description || ""}</p>
          <button
            onClick={() => handleCopy(idea.description || "", "desc")}
            className="text-on-surface-variant hover:text-primary transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">
              {copiedField === "desc" ? "check" : "content_copy"}
            </span>
          </button>
        </div>
      </div>

      {/* CTA */}
      <div className="mb-5">
        <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-2 uppercase tracking-widest">
          CTA
        </p>
        <div className="bg-tertiary/5 rounded-lg p-3 flex items-start gap-2">
          <span className="material-symbols-outlined text-tertiary text-[18px] mt-0.5">campaign</span>
          <p className="text-on-surface text-[0.875rem] flex-1">{idea.cta || ""}</p>
          <button
            onClick={() => handleCopy(idea.cta || "", "cta")}
            className="text-on-surface-variant hover:text-primary transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">
              {copiedField === "cta" ? "check" : "content_copy"}
            </span>
          </button>
        </div>
      </div>

      {/* Hashtags */}
      <div className="mb-5">
        <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-2 uppercase tracking-widest">
          Hashtag'ler
        </p>
        <div className="flex flex-wrap gap-2">
          {(idea.hashtags || []).map((tag, i) => (
            <span
              key={i}
              className="bg-surface-container-low px-3 py-1 rounded-full text-[0.75rem] font-medium text-on-surface-variant"
            >
              {tag.startsWith("#") ? tag : `#${tag}`}
            </span>
          ))}
        </div>
        <button
          onClick={() => handleCopy((idea.hashtags || []).join(" "), "hashtags")}
          className="mt-2 text-on-surface-variant hover:text-primary text-[0.6875rem] font-bold flex items-center gap-1 transition-colors"
        >
          <span className="material-symbols-outlined text-[14px]">
            {copiedField === "hashtags" ? "check" : "content_copy"}
          </span>
          {copiedField === "hashtags" ? "Kopyalandı" : "Hashtag'leri Kopyala"}
        </button>
      </div>

      {/* Scenario — collapsible */}
      <div>
        <button
          onClick={() => setScenarioOpen(!scenarioOpen)}
          className="flex items-center gap-2 text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest hover:text-on-surface transition-colors mb-3"
        >
          <span
            className="material-symbols-outlined text-[18px] transition-transform"
            style={{ transform: scenarioOpen ? "rotate(180deg)" : "rotate(0deg)" }}
          >
            expand_more
          </span>
          Detaylı Senaryo (Saniye Saniye)
        </button>

        {scenarioOpen && (
          <div className="space-y-2">
            {(idea.scenario || []).map((step, i) => (
              <div
                key={i}
                className="bg-surface-container-low rounded-lg p-4"
              >
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-2">
                    <p className="text-[0.6875rem] font-bold text-primary">{step.timeRange}</p>
                  </div>
                  <div className="col-span-4">
                    <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-1 uppercase tracking-widest">
                      Görsel
                    </p>
                    <p className="text-on-surface text-[0.8125rem]">{step.visual}</p>
                  </div>
                  <div className="col-span-4">
                    <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-1 uppercase tracking-widest">
                      Ses / Konuşma
                    </p>
                    <p className="text-on-surface text-[0.8125rem]">{step.audio}</p>
                    {step.text && (
                      <p className="text-primary text-[0.75rem] mt-1 font-medium">
                        Metin: {step.text}
                      </p>
                    )}
                  </div>
                  <div className="col-span-2">
                    {step.effect && (
                      <>
                        <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-1 uppercase tracking-widest">
                          Efekt
                        </p>
                        <p className="text-tertiary text-[0.75rem] font-medium">{step.effect}</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <button
              onClick={() =>
                handleCopy(
                  (idea.scenario || [])
                    .map(
                      (s) =>
                        `[${s.timeRange}]\nGörsel: ${s.visual}\nSes: ${s.audio}${s.text ? `\nMetin: ${s.text}` : ""}${s.effect ? `\nEfekt: ${s.effect}` : ""}`
                    )
                    .join("\n\n"),
                  "scenario"
                )
              }
              className="mt-2 text-on-surface-variant hover:text-primary text-[0.6875rem] font-bold flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[14px]">
                {copiedField === "scenario" ? "check" : "content_copy"}
              </span>
              {copiedField === "scenario" ? "Kopyalandı" : "Senaryoyu Kopyala"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
