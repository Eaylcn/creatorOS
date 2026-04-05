"use client";

import { useState } from "react";

interface TagsSectionProps {
  tags: string[];
}

export function TagsSection({ tags }: TagsSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyAll = () => {
    navigator.clipboard.writeText(tags.join(", "));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary">sell</span>
          <h3 className="text-lg font-bold">Etiketler</h3>
          <span className="text-[0.6875rem] text-on-surface-variant">{tags.length} adet</span>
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
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, i) => (
          <span
            key={i}
            className="bg-surface-container-low px-3 py-1.5 rounded-full text-[0.6875rem] font-medium text-on-surface-variant hover:bg-primary-fixed hover:text-on-primary-fixed-variant transition-colors cursor-default"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
