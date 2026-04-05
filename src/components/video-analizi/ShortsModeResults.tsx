"use client";

import { useState } from "react";
import type { ShortsAnalysisResponse } from "@/lib/types";

interface ShortsModeResultsProps {
  data: ShortsAnalysisResponse;
}

export function ShortsModeResults({ data }: ShortsModeResultsProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const score = data.score ?? { overall: 0, hook: 0, flow: 0, cta: 0, seo: 0 };
  const hookAnalysis = data.hookAnalysis ?? { current: "", verdict: "Orta" as const, comment: "", alternatives: [] };
  const flowAnalysis = data.flowAnalysis ?? { timeline: [], dropoffPoint: "", retentionTip: "" };
  const ctaAnalysis = data.ctaAnalysis ?? { current: "", verdict: "Orta" as const, alternatives: [], timingTip: "" };
  const titleAnalysis = data.titleAnalysis ?? { current: "", charCount: 0, issues: [], alternatives: [] };
  const descriptionAnalysis = data.descriptionAnalysis ?? { current: "", issues: [], optimized: "" };
  const seriesPotential = data.seriesPotential ?? [];
  const improvements = {
    strengths: data.improvements?.strengths ?? [],
    weaknesses: data.improvements?.weaknesses ?? [],
    nextTime: data.improvements?.nextTime ?? [],
  };

  const scoreColor = (s: number) =>
    s >= 7 ? "text-green-600 bg-green-100" : s >= 5 ? "text-yellow-600 bg-yellow-100" : "text-red-600 bg-red-100";

  const verdictColor = (v: string) =>
    v === "Güçlü" ? "text-green-600 bg-green-100" : v === "Orta" ? "text-yellow-600 bg-yellow-100" : "text-red-600 bg-red-100";

  const statusColor = (s: string) =>
    s === "strong" ? "bg-green-400" : s === "medium" ? "bg-yellow-400" : "bg-red-400";

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Score Card */}
        <div className="lg:col-span-12 bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-primary">scoreboard</span>
            <h3 className="text-lg font-bold">Genel Skor</h3>
          </div>
          <div className="flex flex-wrap gap-6 items-center">
            <div className={`${scoreColor(score.overall)} rounded-2xl p-6 text-center min-w-[100px]`}>
              <span className="text-4xl font-black">{score.overall}</span>
              <p className="text-[0.6875rem] font-bold mt-1">/10</p>
            </div>
            <div className="flex flex-wrap gap-4 flex-1">
              {[
                { label: "Hook", value: score.hook, icon: "record_voice_over" },
                { label: "İçerik Akışı", value: score.flow, icon: "timeline" },
                { label: "CTA", value: score.cta, icon: "campaign" },
                { label: "SEO", value: score.seo, icon: "search" },
              ].map((item) => (
                <div key={item.label} className="bg-surface-container-low rounded-xl p-4 flex items-center gap-3 min-w-[150px] flex-1">
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">{item.icon}</span>
                  <div>
                    <p className="text-[0.6875rem] text-on-surface-variant font-bold uppercase tracking-widest">{item.label}</p>
                    <p className={`text-lg font-black ${item.value >= 7 ? "text-green-600" : item.value >= 5 ? "text-yellow-600" : "text-red-600"}`}>
                      {item.value}/10
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hook Analysis */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-primary">record_voice_over</span>
            <h3 className="text-lg font-bold">Hook Analizi</h3>
            <span className={`${verdictColor(hookAnalysis.verdict)} text-[10px] font-black px-2.5 py-1 rounded-full uppercase`}>
              {hookAnalysis.verdict}
            </span>
          </div>
          <div className="bg-surface-container-low p-4 rounded-xl border-l-4 border-primary mb-4">
            <p className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest mb-1">Mevcut Hook</p>
            <p className="text-[0.875rem] font-semibold">&ldquo;{hookAnalysis.current}&rdquo;</p>
          </div>
          <p className="text-[0.875rem] text-on-surface-variant leading-relaxed mb-6">{hookAnalysis.comment}</p>

          <p className="text-[0.6875rem] font-black text-on-surface-variant uppercase tracking-widest mb-3">Alternatif Hooklar</p>
          <div className="space-y-3">
            {hookAnalysis.alternatives.map((alt, i) => (
              <div key={i} className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/[0.15] hover:border-primary/20 transition-all">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-[0.6875rem] font-black text-primary uppercase tracking-widest">{alt.approach}</span>
                  <button
                    onClick={() => handleCopy(alt.text, `hook-${i}`)}
                    className="text-primary text-[10px] font-bold bg-surface-container-lowest px-2 py-1 rounded shadow-sm hover:shadow-md transition-shadow flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[14px]">{copiedField === `hook-${i}` ? "check" : "content_copy"}</span>
                  </button>
                </div>
                <p className="text-[0.875rem] font-medium mb-1">&ldquo;{alt.text}&rdquo;</p>
                <p className="text-[0.6875rem] text-on-surface-variant">{alt.why}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Content Flow Analysis */}
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-primary">timeline</span>
            <h3 className="text-lg font-bold">İçerik Akışı</h3>
          </div>
          <div className="space-y-2 mb-6">
            {flowAnalysis.timeline.map((t, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full ${statusColor(t.status)} shrink-0 mt-1`} />
                  {i < flowAnalysis.timeline.length - 1 && <div className="w-0.5 h-8 bg-outline-variant/20" />}
                </div>
                <div className="flex-1 pb-2">
                  <span className="text-[0.6875rem] font-bold text-on-surface">{t.range}</span>
                  <p className="text-[0.6875rem] text-on-surface-variant">{t.note}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
            <p className="text-[0.6875rem] font-bold text-yellow-700 uppercase tracking-widest mb-1">Kayıp Noktası</p>
            <p className="text-[0.8125rem] text-yellow-800 leading-relaxed">{flowAnalysis.dropoffPoint}</p>
          </div>
          <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 mt-3">
            <p className="text-[0.6875rem] font-bold text-primary uppercase tracking-widest mb-1">İpucu</p>
            <p className="text-[0.8125rem] text-on-surface-variant leading-relaxed">{flowAnalysis.retentionTip}</p>
          </div>
        </div>

        {/* CTA Analysis */}
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-primary">campaign</span>
            <h3 className="text-lg font-bold">CTA Analizi</h3>
            <span className={`${verdictColor(ctaAnalysis.verdict)} text-[10px] font-black px-2.5 py-1 rounded-full uppercase`}>
              {ctaAnalysis.verdict}
            </span>
          </div>
          <div className="bg-surface-container-low p-4 rounded-xl mb-4">
            <p className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-widest mb-1">Mevcut CTA</p>
            <p className="text-[0.875rem] text-on-surface-variant italic">{ctaAnalysis.current}</p>
          </div>
          <p className="text-[0.6875rem] font-black text-on-surface-variant uppercase tracking-widest mb-3">Alternatif CTA&apos;lar</p>
          <div className="space-y-3">
            {ctaAnalysis.alternatives.map((alt, i) => (
              <div key={i} className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/[0.15]">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-[0.6875rem] font-black text-on-surface-variant/60 uppercase tracking-widest">{alt.style}</span>
                  <button
                    onClick={() => handleCopy(alt.text, `cta-${i}`)}
                    className="text-primary text-[10px] font-bold bg-surface-container-lowest px-2 py-1 rounded shadow-sm hover:shadow-md transition-shadow flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[14px]">{copiedField === `cta-${i}` ? "check" : "content_copy"}</span>
                  </button>
                </div>
                <p className="text-[0.875rem] font-medium">{alt.text}</p>
              </div>
            ))}
          </div>
          <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 mt-4">
            <p className="text-[0.6875rem] font-bold text-primary uppercase tracking-widest mb-1">Zamanlama</p>
            <p className="text-[0.8125rem] text-on-surface-variant">{ctaAnalysis.timingTip}</p>
          </div>
        </div>

        {/* Title & Description Optimization */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-primary">edit_note</span>
            <h3 className="text-lg font-bold">Başlık &amp; Açıklama Optimizasyonu</h3>
          </div>

          {/* Title */}
          <div className="mb-6">
            <p className="text-[0.6875rem] font-black text-on-surface-variant uppercase tracking-widest mb-3">Mevcut Başlık</p>
            <div className="bg-surface-container-low p-4 rounded-xl border-l-4 border-primary mb-2">
              <p className="text-[0.875rem] font-semibold">{titleAnalysis.current}</p>
              <p className="text-[0.6875rem] text-on-surface-variant mt-1">{titleAnalysis.charCount} karakter</p>
            </div>
            <ul className="space-y-1 mb-4">
              {titleAnalysis.issues.map((issue, i) => (
                <li key={i} className="text-[0.6875rem] text-on-surface-variant flex items-center gap-2">
                  <span className="material-symbols-outlined text-[14px]">
                    {issue.startsWith("Ama") || issue.startsWith("Ancak") || issue.toLowerCase().includes("eksik") || issue.toLowerCase().includes("yok")
                      ? "warning"
                      : "check_circle"}
                  </span>
                  {issue}
                </li>
              ))}
            </ul>
            <p className="text-[0.6875rem] font-black text-on-surface-variant uppercase tracking-widest mb-3">Alternatif Başlıklar</p>
            <div className="space-y-2">
              {titleAnalysis.alternatives.map((alt, i) => (
                <button
                  key={i}
                  onClick={() => handleCopy(alt.text, `title-${i}`)}
                  className="w-full text-left p-3 rounded-xl border border-outline-variant/[0.15] hover:border-primary/30 hover:bg-primary/5 transition-all flex justify-between items-center gap-3"
                >
                  <p className="text-[0.875rem] font-semibold">{alt.text}</p>
                  <span className="bg-primary-fixed text-on-primary-fixed-variant text-[10px] font-black px-2 py-0.5 rounded uppercase shrink-0">{alt.badge}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <p className="text-[0.6875rem] font-black text-on-surface-variant uppercase tracking-widest mb-3">Açıklama Analizi</p>
            <ul className="space-y-1 mb-4">
              {descriptionAnalysis.issues.map((issue, i) => (
                <li key={i} className="text-[0.6875rem] text-on-surface-variant flex items-center gap-2">
                  <span className="material-symbols-outlined text-[14px] text-yellow-600">warning</span>
                  {issue}
                </li>
              ))}
            </ul>
            <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/[0.15] relative">
              <p className="text-[0.6875rem] font-black text-primary uppercase tracking-widest mb-2">Optimize Edilmiş Açıklama</p>
              <p className="text-[0.875rem] text-on-surface leading-relaxed whitespace-pre-line pr-8">
                {descriptionAnalysis.optimized}
              </p>
              <button
                onClick={() => handleCopy(descriptionAnalysis.optimized, "opt-desc")}
                className="absolute top-4 right-4 text-primary text-[10px] font-bold bg-surface-container-lowest px-2 py-1 rounded shadow-sm hover:shadow-md transition-shadow flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[14px]">{copiedField === "opt-desc" ? "check" : "content_copy"}</span>
                {copiedField === "opt-desc" ? "Kopyalandı" : "Kopyala"}
              </button>
            </div>
          </div>
        </div>

        {/* Series Potential */}
        <div className="lg:col-span-12 bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-primary">auto_awesome</span>
            <h3 className="text-lg font-bold">Seri Potansiyeli</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {seriesPotential.map((s, i) => (
              <div key={i} className="bg-surface-container-low p-5 rounded-xl border border-outline-variant/[0.15]">
                <p className="text-[0.875rem] font-bold text-on-surface mb-2">{s.title}</p>
                <p className="text-[0.8125rem] text-on-surface-variant leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths & Improvements */}
        <div className="lg:col-span-12 bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-primary">insights</span>
            <h3 className="text-lg font-bold">Güçlü Yanlar &amp; İyileştirmeler</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-[0.6875rem] font-black text-green-600 uppercase tracking-widest mb-3">Güçlü Yanlar</p>
              <ul className="space-y-2">
                {improvements.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-[0.875rem] text-on-surface-variant">
                    <span className="material-symbols-outlined text-green-600 text-[16px] mt-0.5">check_circle</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[0.6875rem] font-black text-red-600 uppercase tracking-widest mb-3">Geliştirilmeli</p>
              <ul className="space-y-2">
                {improvements.weaknesses.map((w, i) => (
                  <li key={i} className="flex items-start gap-2 text-[0.875rem] text-on-surface-variant">
                    <span className="material-symbols-outlined text-red-600 text-[16px] mt-0.5">error</span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[0.6875rem] font-black text-primary uppercase tracking-widest mb-3">Bir Dahakine</p>
              <ul className="space-y-2">
                {improvements.nextTime.map((n, i) => (
                  <li key={i} className="flex items-start gap-2 text-[0.875rem] text-on-surface-variant">
                    <span className="material-symbols-outlined text-primary text-[16px] mt-0.5">lightbulb</span>
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
