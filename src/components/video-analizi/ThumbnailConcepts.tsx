"use client";

import { useEffect, useState } from "react";
import type { ThumbnailConcept } from "@/lib/types";

interface ThumbnailConceptsProps {
  concepts: ThumbnailConcept[];
}

const DEFAULT_THUMBNAIL_NOTE =
  "Thumbnail'da kullanacağımız karakter, eklenen image üzerindeki T-pose karakter olacak. Karakterin pozunu bu thumbnail fikrine uygun şekilde düzenle, kılıcını kompozisyona uygun bir yere yerleştir. Minecraft art tarzında olsun.";

function buildConceptText(concept: ThumbnailConcept, defaultNote: string): string {
  const note = defaultNote.trim();
  const parts = [
    `Görsel Tarif: ${concept.visual}`,
    `Text Overlay: ${concept.textOverlay}`,
    `Renk Paleti: ${concept.colorPalette}`,
    `AI Prompt: ${concept.aiPrompt}`,
  ];
  if (note) parts.push("", `Not: ${note}`);
  return parts.join("\n");
}

export function ThumbnailConcepts({ concepts }: ThumbnailConceptsProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [defaultNote, setDefaultNote] = useState<string>(DEFAULT_THUMBNAIL_NOTE);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("creatoros_thumbnail_default_note");
      if (stored !== null) setDefaultNote(stored);
    } catch {
      // ignore
    }
  }, []);

  const concept = concepts[activeTab];

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleCopyConcept = () => {
    handleCopy(buildConceptText(concept, defaultNote), "concept-all");
  };

  const handleCopyAllConcepts = () => {
    const text = concepts
      .map((c, i) => `### Fikir ${i + 1}: ${c.name}\n${buildConceptText(c, defaultNote)}`)
      .join("\n\n---\n\n");
    handleCopy(text, "all-concepts");
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15] h-full">
      <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary">lightbulb</span>
          <h3 className="text-lg font-bold">Küçük Resim Fikirleri</h3>
        </div>
        <button
          onClick={handleCopyAllConcepts}
          className="bg-primary/10 text-primary px-3 py-1.5 rounded-lg text-[0.6875rem] font-bold hover:bg-primary/20 transition-colors flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[14px]">
            {copiedField === "all-concepts" ? "check" : "content_copy"}
          </span>
          {copiedField === "all-concepts" ? "Tüm Fikirler Kopyalandı" : "Tüm Fikirleri Kopyala"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {concepts.map((c, i) => (
          <button
            key={i}
            onClick={() => setActiveTab(i)}
            className={`px-3 py-1.5 rounded-full text-[0.6875rem] font-bold transition-colors ${
              activeTab === i
                ? "bg-primary text-on-primary"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Per-concept copy-all */}
      <div className="flex justify-end mb-3">
        <button
          onClick={handleCopyConcept}
          className="btn-primary-gradient text-on-primary px-4 py-2 rounded-lg text-[0.6875rem] font-bold hover:opacity-90 transition-opacity flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[14px]">
            {copiedField === "concept-all" ? "check" : "content_copy"}
          </span>
          {copiedField === "concept-all" ? "Kopyalandı" : "Bu Fikri Formatlı Kopyala"}
        </button>
      </div>

      {/* Active Concept */}
      <div className="space-y-4">
        <ConceptField
          label="Görsel Tarif"
          value={concept.visual}
          onCopy={() => handleCopy(concept.visual, "visual")}
          copied={copiedField === "visual"}
        />
        <ConceptField
          label="Text Overlay"
          value={concept.textOverlay}
          onCopy={() => handleCopy(concept.textOverlay, "text")}
          copied={copiedField === "text"}
        />
        <ConceptField
          label="Renk Paleti"
          value={concept.colorPalette}
          onCopy={() => handleCopy(concept.colorPalette, "palette")}
          copied={copiedField === "palette"}
        />
        <ConceptField
          label="AI Prompt"
          value={concept.aiPrompt}
          onCopy={() => handleCopy(concept.aiPrompt, "prompt")}
          copied={copiedField === "prompt"}
        />
        {defaultNote.trim() && (
          <div className="bg-primary/5 p-4 rounded-xl">
            <div className="flex justify-between items-start mb-2 gap-2">
              <span className="text-[0.6875rem] font-black text-primary uppercase tracking-widest">
                Varsayılan Karakter Notu
              </span>
              <span className="text-[0.625rem] text-on-surface-variant/60">
                Ayarlar &gt; Thumbnail Varsayılan Notu
              </span>
            </div>
            <p className="text-[0.8125rem] text-on-surface-variant leading-relaxed whitespace-pre-wrap">
              {defaultNote}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function ConceptField({
  label,
  value,
  onCopy,
  copied,
}: {
  label: string;
  value: string;
  onCopy: () => void;
  copied: boolean;
}) {
  return (
    <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/[0.15]">
      <div className="flex justify-between items-start mb-2">
        <span className="text-[0.6875rem] font-black text-primary uppercase tracking-widest">
          {label}
        </span>
        <button
          onClick={onCopy}
          className="text-primary text-[10px] font-bold bg-surface-container-lowest px-2 py-1 rounded shadow-sm hover:shadow-md transition-shadow flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-[14px]">
            {copied ? "check" : "content_copy"}
          </span>
          {copied ? "Kopyalandı" : "Kopyala"}
        </button>
      </div>
      <p className="text-[0.8125rem] text-on-surface-variant leading-relaxed">{value}</p>
    </div>
  );
}
