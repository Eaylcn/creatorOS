"use client";

import { useState } from "react";
import type { ThumbnailConcept } from "@/lib/types";

interface ThumbnailConceptsProps {
  concepts: ThumbnailConcept[];
}

export function ThumbnailConcepts({ concepts }: ThumbnailConceptsProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const concept = concepts[activeTab];

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15] h-full">
      <div className="flex items-center gap-3 mb-6">
        <span className="material-symbols-outlined text-primary">lightbulb</span>
        <h3 className="text-lg font-bold">Küçük Resim Fikirleri</h3>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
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
