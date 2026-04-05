"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { TrendRadarResponse, TrendItem, TrendContentIdea } from "@/lib/types";

interface TrendRadarResultsProps {
  data: TrendRadarResponse;
}

function getLevelStyle(level: string): { bg: string; text: string; icon: string } {
  switch (level) {
    case "Patlıyor":
      return { bg: "bg-error/10", text: "text-error", icon: "local_fire_department" };
    case "Yükseliyor":
      return { bg: "bg-tertiary/10", text: "text-tertiary", icon: "trending_up" };
    case "Erken Fırsat":
      return { bg: "bg-primary/10", text: "text-primary", icon: "target" };
    default:
      return { bg: "bg-surface-container-low", text: "text-on-surface-variant", icon: "trending_flat" };
  }
}

function getLifespanLabel(lifespan: string): string {
  switch (lifespan) {
    case "kısa": return "1-2 gün";
    case "orta": return "~1 hafta";
    case "uzun": return "Süregelen";
    default: return lifespan;
  }
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1 text-[0.6875rem] text-on-surface-variant hover:text-primary transition-colors"
      title="Kopyala"
    >
      <span className="material-symbols-outlined text-[14px]">
        {copied ? "check" : "content_copy"}
      </span>
      {label && <span>{copied ? "Kopyalandı" : label}</span>}
    </button>
  );
}

function ContentIdeaCard({ idea, trendTitle }: { idea: TrendContentIdea; trendTitle: string }) {
  const router = useRouter();

  const handleTransferToShorts = () => {
    // Trend fikrinin bilgilerini localStorage'a yaz
    const transferData = {
      gameName: trendTitle,
      prompt: `${idea.title}\n\nHook: ${idea.hook}\n\nNeden viral: ${idea.whyViral}`,
      source: "trend-radar",
    };
    localStorage.setItem("creatoros_trend_to_shorts", JSON.stringify(transferData));
    router.push("/shorts");
  };

  return (
    <div className="bg-surface-container-low rounded-xl p-4 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-[0.625rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
              idea.contentType === "Shorts"
                ? "bg-tertiary/10 text-tertiary"
                : "bg-primary/10 text-primary"
            }`}>
              {idea.contentType}
            </span>
          </div>
          <p className="text-[0.875rem] font-bold text-on-surface">{idea.title}</p>
        </div>
        <CopyButton text={idea.title} />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-start gap-2">
          <span className="material-symbols-outlined text-[14px] text-primary mt-0.5 shrink-0">mic</span>
          <div className="flex-1">
            <p className="text-[0.6875rem] text-on-surface-variant uppercase tracking-wider font-bold mb-0.5">Hook</p>
            <p className="text-[0.8125rem] text-on-surface italic">&ldquo;{idea.hook}&rdquo;</p>
          </div>
          <CopyButton text={idea.hook} />
        </div>

        <div className="flex items-start gap-2">
          <span className="material-symbols-outlined text-[14px] text-tertiary mt-0.5 shrink-0">bolt</span>
          <div>
            <p className="text-[0.6875rem] text-on-surface-variant uppercase tracking-wider font-bold mb-0.5">Neden Viral</p>
            <p className="text-[0.8125rem] text-on-surface">{idea.whyViral}</p>
          </div>
        </div>
      </div>

      {/* Shorts Generator'a Aktar */}
      {idea.contentType === "Shorts" && (
        <button
          onClick={handleTransferToShorts}
          className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[0.75rem] font-bold transition-all duration-200 bg-primary/8 text-primary hover:bg-primary/15"
        >
          <span className="material-symbols-outlined text-[16px]">auto_videocam</span>
          Shorts Generator'da Detaylandır
        </button>
      )}
    </div>
  );
}

function TrendCard({ trend, index }: { trend: TrendItem; index: number }) {
  const [expanded, setExpanded] = useState(index === 0);
  const levelStyle = getLevelStyle(trend.level);

  return (
    <div className="bg-surface-container-lowest rounded-xl overflow-hidden">
      {/* Header — always visible */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-4 flex items-center gap-4 hover:bg-primary/5 transition-colors text-left"
      >
        {/* Level badge */}
        <div className={`shrink-0 w-10 h-10 rounded-xl ${levelStyle.bg} flex items-center justify-center`}>
          <span className={`material-symbols-outlined text-[20px] ${levelStyle.text}`}>
            {levelStyle.icon}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[0.9375rem] font-bold text-on-surface truncate">{trend.title}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`text-[0.625rem] font-bold uppercase tracking-wider ${levelStyle.text}`}>
              {trend.level}
            </span>
            <span className="text-on-surface-variant/30">·</span>
            <span className="text-[0.6875rem] text-on-surface-variant">
              {getLifespanLabel(trend.lifespan)}
            </span>
            <span className="text-on-surface-variant/30">·</span>
            <span className="text-[0.6875rem] text-on-surface-variant">
              {(trend.platforms ?? []).join(", ")}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[0.6875rem] text-on-surface-variant">
            {(trend.ideas ?? []).length} fikir
          </span>
          <span className="material-symbols-outlined text-on-surface-variant text-[18px] transition-transform" style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}>
            expand_more
          </span>
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div className="px-5 pb-5 space-y-4">
          {/* Reason */}
          <p className="text-[0.8125rem] text-on-surface-variant leading-relaxed">{trend.reason}</p>

          {/* Ideas */}
          <div className="space-y-3">
            <p className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-[0.05em]">
              İçerik Fikirleri
            </p>
            {(trend.ideas ?? []).map((idea, i) => (
              <ContentIdeaCard key={i} idea={idea} trendTitle={trend.title} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function TrendRadarResults({ data }: TrendRadarResultsProps) {
  return (
    <div className="space-y-6">
      {/* Urgent Opportunities */}
      {(data.urgentOpportunities ?? []).length > 0 && (
        <div className="bg-error/5 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-error text-[20px]">priority_high</span>
            <h3 className="text-[0.875rem] font-bold text-error">Kaçırma!</h3>
          </div>
          <div className="space-y-2">
            {(data.urgentOpportunities ?? []).map((opp, i) => (
              <div key={i} className="flex items-start gap-3 bg-surface-container-lowest rounded-xl p-4">
                <span className="material-symbols-outlined text-error text-[18px] mt-0.5 shrink-0">schedule</span>
                <div className="flex-1">
                  <p className="text-[0.875rem] font-bold text-on-surface">{opp.title}</p>
                  <p className="text-[0.8125rem] text-on-surface-variant mt-0.5">{opp.reason}</p>
                  <p className="text-[0.75rem] font-semibold text-error mt-1">{opp.timing}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trend Cards */}
      <div className="space-y-3">
        <h3 className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-[0.05em] px-1">
          Trend Haritası
        </h3>
        {(data.trends ?? []).map((trend, i) => (
          <TrendCard key={i} trend={trend} index={i} />
        ))}
      </div>

      {/* Weekly Summary + Rising/Declining */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Weekly Summary */}
        <div className="bg-surface-container-lowest rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[18px]">summarize</span>
            <h3 className="text-[0.875rem] font-bold text-on-surface">Haftalık Özet</h3>
          </div>
          <p className="text-[0.8125rem] text-on-surface-variant leading-relaxed">
            {data.weeklySummary ?? ""}
          </p>
        </div>

        {/* Rising & Declining */}
        <div className="space-y-4">
          {/* Rising Games */}
          <div className="bg-surface-container-lowest rounded-xl p-5 space-y-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-tertiary text-[18px]">arrow_upward</span>
              <h3 className="text-[0.875rem] font-bold text-on-surface">Yükselen Oyunlar</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {(data.risingGames ?? []).map((game, i) => (
                <span key={i} className="px-3 py-1.5 bg-tertiary/10 text-tertiary text-[0.75rem] font-semibold rounded-full">
                  {game}
                </span>
              ))}
            </div>
          </div>

          {/* Declining Interests */}
          <div className="bg-surface-container-lowest rounded-xl p-5 space-y-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-on-surface-variant/50 text-[18px]">arrow_downward</span>
              <h3 className="text-[0.875rem] font-bold text-on-surface">Düşen İlgi</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {(data.decliningInterests ?? []).map((item, i) => (
                <span key={i} className="px-3 py-1.5 bg-surface-container-low text-on-surface-variant text-[0.75rem] font-semibold rounded-full">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
