"use client";

import { useState } from "react";
import type { AnalysisRecord } from "@/lib/analysis-history";

interface AnalysisHistoryProps {
  records: AnalysisRecord[];
  onLoad: (record: AnalysisRecord) => void;
  onDelete: (id: string) => void;
}

export function AnalysisHistory({ records, onLoad, onDelete }: AnalysisHistoryProps) {
  const [expanded, setExpanded] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const visibleRecords = expanded ? records : records.slice(0, 3);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDelete = (id: string) => {
    if (confirmDeleteId === id) {
      onDelete(id);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
      setTimeout(() => setConfirmDeleteId(null), 3000);
    }
  };

  return (
    <section className="mt-12">
      <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary">history</span>
            <h3 className="text-lg font-bold">Analiz Geçmişi</h3>
            <span className="text-[0.6875rem] text-on-surface-variant">
              {records.length} kayıt
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {visibleRecords.map((record) => {
            const titlePreview =
              record.mode === "video" && "titles" in record.result
                ? record.result.titles?.[0]?.text || "Başlıksız analiz"
                : record.mode === "shorts"
                  ? "Shorts Analizi"
                  : "Başlıksız analiz";

            return (
              <div
                key={record.id}
                className="group flex items-center gap-4 p-4 rounded-xl bg-surface-container-low hover:bg-primary/5 transition-colors"
              >
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-[0.875rem] font-semibold text-on-surface truncate">
                    {record.gameName || "Oyun belirtilmemiş"}
                    {record.episode && (
                      <span className="text-on-surface-variant font-normal"> — Bölüm {record.episode}</span>
                    )}
                  </p>
                  <p className="text-[0.75rem] text-on-surface-variant/70 truncate mt-0.5">
                    {titlePreview}
                  </p>
                  <p className="text-[0.6875rem] text-on-surface-variant/50 mt-1">
                    {formatDate(record.createdAt)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onLoad(record)}
                    className="bg-primary/10 text-primary px-3 py-1.5 rounded-lg text-[0.6875rem] font-bold hover:bg-primary/20 transition-colors flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                    Yükle
                  </button>
                  <button
                    onClick={() => handleDelete(record.id)}
                    className={`px-3 py-1.5 rounded-lg text-[0.6875rem] font-bold transition-colors flex items-center gap-1 ${
                      confirmDeleteId === record.id
                        ? "bg-error/20 text-error"
                        : "bg-surface-container-high text-on-surface-variant hover:bg-error/10 hover:text-error"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                    {confirmDeleteId === record.id ? "Emin misin?" : "Sil"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Show more / less */}
        {records.length > 3 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-4 w-full text-center text-[0.75rem] font-bold text-primary hover:text-primary-container transition-colors py-2"
          >
            {expanded
              ? "Daha az göster"
              : `Tümünü göster (${records.length - 3} daha)`}
          </button>
        )}
      </div>
    </section>
  );
}
