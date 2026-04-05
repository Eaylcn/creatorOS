"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useHistory } from "@/components/HistoryContext";
import type { AnalysisRecord } from "@/lib/analysis-history";

function getRelativeTime(dateStr: string): string {
  const now = Date.now();
  const diff = now - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Az önce";
  if (mins < 60) return `${mins} dk önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} gün önce`;
  const weeks = Math.floor(days / 7);
  return `${weeks} hafta önce`;
}

function getMondayOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setHours(0, 0, 0, 0);
  d.setDate(diff);
  return d;
}

const MODE_LABELS: Record<string, string> = {
  video: "Video Analizi",
  shorts: "Shorts Analizi",
  "shorts-generator": "Shorts Generator",
};

const SUBMODE_LABELS: Record<string, string> = {
  "gaming-video": "Gaming (Videodan)",
  "gaming-free": "Gaming (Serbest)",
  vibecoding: "VibeCoding",
};

export default function DashboardPage() {
  const { history } = useHistory();

  const stats = useMemo(() => {
    const totalCount = history.length;

    // This week
    const monday = getMondayOfWeek(new Date());
    const thisWeekCount = history.filter(
      (r) => new Date(r.createdAt) >= monday
    ).length;

    // Top game
    const gameFreq: Record<string, number> = {};
    for (const r of history) {
      const name = r.gameName?.trim();
      if (name) gameFreq[name] = (gameFreq[name] ?? 0) + 1;
    }
    const topGame =
      Object.entries(gameFreq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

    // Last analysis
    const lastAnalysis = history[0]?.createdAt
      ? getRelativeTime(history[0].createdAt)
      : "—";

    // Mode distribution
    const modeDist: Record<string, number> = {};
    const subModeDist: Record<string, number> = {};
    for (const r of history) {
      modeDist[r.mode] = (modeDist[r.mode] ?? 0) + 1;
      if (r.subMode) {
        subModeDist[r.subMode] = (subModeDist[r.subMode] ?? 0) + 1;
      }
    }

    // Game distribution (top 10)
    const gameDist = Object.entries(gameFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    const gameMax = gameDist[0]?.[1] ?? 1;

    // Weekly rhythm (last 4 weeks)
    const weeks: { label: string; count: number }[] = [];
    for (let i = 0; i < 4; i++) {
      const weekStart = new Date(monday);
      weekStart.setDate(weekStart.getDate() - i * 7);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      const count = history.filter((r) => {
        const d = new Date(r.createdAt);
        return d >= weekStart && d < weekEnd;
      }).length;
      const label =
        i === 0
          ? "Bu hafta"
          : i === 1
            ? "1 hafta önce"
            : `${i} hafta önce`;
      weeks.push({ label, count });
    }
    const weekMax = Math.max(...weeks.map((w) => w.count), 1);

    return {
      totalCount,
      thisWeekCount,
      topGame,
      lastAnalysis,
      modeDist,
      subModeDist,
      gameDist,
      gameMax,
      weeks,
      weekMax,
    };
  }, [history]);

  // Empty state
  if (history.length === 0) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="mb-10">
          <h2 className="text-[2.5rem] font-extrabold tracking-tight text-on-surface mb-2 leading-tight">
            Pano
          </h2>
          <p className="text-on-surface-variant font-medium text-[0.875rem]">
            Analizlerinin özeti ve üretim istatistiklerin
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-12 text-center">
          <span className="material-symbols-outlined text-[48px] text-on-surface-variant/40 mb-4 block">
            insert_chart
          </span>
          <p className="text-on-surface-variant text-[0.875rem] mb-4">
            Henüz analiz yapılmamış. İlk analizini yap, istatistiklerin burada
            görünsün.
          </p>
          <Link
            href="/video-analizi"
            className="inline-flex items-center gap-2 btn-primary-gradient text-on-primary px-6 py-2.5 rounded-xl font-semibold text-[0.875rem] transition-opacity hover:opacity-90"
          >
            <span className="material-symbols-outlined text-[18px]">
              analytics
            </span>
            Video Analizi'ne Git
          </Link>
        </div>

        <div className="mt-12 flex items-center justify-between text-on-surface-variant text-[0.6875rem] border-t border-outline-variant/10 pt-8 pb-12">
          <span className="flex items-center gap-1">
            <span
              className="material-symbols-outlined text-[14px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              bolt
            </span>
            Claude AI ile desteklenmektedir
          </span>
        </div>
      </div>
    );
  }

  const modeTotal = Object.values(stats.modeDist).reduce(
    (s, v) => s + v,
    0
  ) || 1;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-10">
        <h2 className="text-[2.5rem] font-extrabold tracking-tight text-on-surface mb-2 leading-tight">
          Pano
        </h2>
        <p className="text-on-surface-variant font-medium text-[0.875rem]">
          Analizlerinin özeti ve üretim istatistiklerin
        </p>
      </div>

      {/* Stat Cards — Top Band */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon="functions"
          label="Toplam Analiz"
          value={String(stats.totalCount)}
        />
        <StatCard
          icon="date_range"
          label="Bu Hafta"
          value={String(stats.thisWeekCount)}
        />
        <StatCard
          icon="sports_esports"
          label="En Çok Oyun"
          value={stats.topGame}
          small
        />
        <StatCard
          icon="schedule"
          label="Son Analiz"
          value={stats.lastAnalysis}
          small
        />
      </div>

      {/* Bottom Grid — 2 columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Mode Distribution */}
        <div className="bg-surface-container-lowest rounded-xl p-6">
          <h3 className="text-[0.6875rem] uppercase tracking-[0.05em] text-on-surface-variant font-semibold mb-4">
            Tür Dağılımı
          </h3>
          <div className="space-y-3">
            {(["video", "shorts", "shorts-generator"] as const).map((mode) => {
              const count = stats.modeDist[mode] ?? 0;
              const pct = Math.round((count / modeTotal) * 100);
              return (
                <div key={mode}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[0.875rem] text-on-surface font-medium">
                      {MODE_LABELS[mode]}
                    </span>
                    <span className="text-[0.875rem] text-on-surface-variant font-semibold">
                      {count}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className="h-full rounded-full btn-primary-gradient transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sub-modes */}
          {Object.keys(stats.subModeDist).length > 0 && (
            <div className="mt-5 pt-4 border-t border-outline-variant/10">
              <p className="text-[0.6875rem] uppercase tracking-[0.05em] text-on-surface-variant font-semibold mb-3">
                Generator Alt Modları
              </p>
              <div className="space-y-2">
                {Object.entries(stats.subModeDist)
                  .sort((a, b) => b[1] - a[1])
                  .map(([sub, count]) => (
                    <div
                      key={sub}
                      className="flex items-center justify-between"
                    >
                      <span className="text-[0.8125rem] text-on-surface-variant">
                        {SUBMODE_LABELS[sub] ?? sub}
                      </span>
                      <span className="text-[0.8125rem] font-semibold text-on-surface">
                        {count}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Game Distribution */}
        <div className="bg-surface-container-lowest rounded-xl p-6">
          <h3 className="text-[0.6875rem] uppercase tracking-[0.05em] text-on-surface-variant font-semibold mb-4">
            Oyun Bazlı Dağılım
          </h3>
          {stats.gameDist.length > 0 ? (
            <div className="space-y-3">
              {stats.gameDist.map(([game, count]) => {
                const pct = Math.round((count / stats.gameMax) * 100);
                return (
                  <div key={game}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[0.875rem] text-on-surface font-medium truncate mr-2">
                        {game}
                      </span>
                      <span className="text-[0.875rem] text-on-surface-variant font-semibold shrink-0">
                        {count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-container-high overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary-container transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-on-surface-variant text-[0.875rem]">
              Henüz oyun verisi yok.
            </p>
          )}
        </div>
      </div>

      {/* Weekly Rhythm */}
      <div className="bg-surface-container-lowest rounded-xl p-6 mb-6">
        <h3 className="text-[0.6875rem] uppercase tracking-[0.05em] text-on-surface-variant font-semibold mb-5">
          Üretim Ritmi — Son 4 Hafta
        </h3>
        <div className="grid grid-cols-4 gap-4">
          {stats.weeks.map((w) => {
            const pct = Math.round((w.count / stats.weekMax) * 100);
            return (
              <div key={w.label} className="flex flex-col items-center gap-2">
                {/* Vertical bar */}
                <div className="w-full h-28 bg-surface-container-high rounded-lg overflow-hidden flex items-end">
                  <div
                    className="w-full rounded-lg btn-primary-gradient transition-all duration-500"
                    style={{
                      height: w.count > 0 ? `${Math.max(pct, 8)}%` : "0%",
                    }}
                  />
                </div>
                <span className="text-[1.25rem] font-bold text-on-surface">
                  {w.count}
                </span>
                <span className="text-[0.6875rem] text-on-surface-variant text-center">
                  {w.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 flex items-center justify-between text-on-surface-variant text-[0.6875rem] border-t border-outline-variant/10 pt-8 pb-12">
        <span className="flex items-center gap-1">
          <span
            className="material-symbols-outlined text-[14px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            bolt
          </span>
          Claude AI ile desteklenmektedir
        </span>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  small,
}: {
  icon: string;
  label: string;
  value: string;
  small?: boolean;
}) {
  return (
    <div className="bg-surface-container-lowest rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <span className="material-symbols-outlined text-[18px] text-primary">
          {icon}
        </span>
        <span className="text-[0.6875rem] uppercase tracking-[0.05em] text-on-surface-variant font-semibold">
          {label}
        </span>
      </div>
      <p
        className={`font-extrabold text-on-surface leading-tight ${small ? "text-[1.25rem]" : "text-[2rem]"} ${small ? "truncate" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
