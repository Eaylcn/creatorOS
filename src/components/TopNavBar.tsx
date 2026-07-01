"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSidebar } from "./SidebarContext";
import { useHistory } from "./HistoryContext";
import { useTheme } from "./ThemeContext";
import type { HistoryMode, ShortsGeneratorHistorySubMode } from "@/lib/analysis-history";

type TabKey = "all" | HistoryMode;
type SubTabKey = "all" | ShortsGeneratorHistorySubMode;

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "Tümü" },
  { key: "video", label: "Video" },
  { key: "shorts", label: "Shorts Analiz" },
  { key: "shorts-generator", label: "Shorts Generator" },
  { key: "trend-radar", label: "Trend Radar" },
];

const GENERATOR_SUB_TABS: { key: SubTabKey; label: string }[] = [
  { key: "all", label: "Tümü" },
  { key: "gaming-video", label: "Videodan" },
  { key: "gaming-free", label: "Serbest" },
  { key: "vibecoding", label: "VibeCoding" },
];

function getRelativeTime(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diffSec = Math.floor((now - then) / 1000);

  if (diffSec < 5) return "az önce";
  if (diffSec < 60) return `${diffSec}sn önce`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}dk önce`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}sa önce`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}g önce`;
  const d = new Date(iso);
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
}

function getModeIcon(mode: HistoryMode): string {
  switch (mode) {
    case "video":
      return "movie";
    case "shorts":
      return "slow_motion_video";
    case "shorts-generator":
      return "rocket_launch";
    case "trend-radar":
      return "trending_up";
  }
}

function getModeLabel(mode: HistoryMode): string {
  switch (mode) {
    case "video":
      return "Video Analizi";
    case "shorts":
      return "Shorts Analizi";
    case "shorts-generator":
      return "Shorts Generator";
    case "trend-radar":
      return "Trend Radar";
  }
}

function getModeColor(mode: HistoryMode): string {
  switch (mode) {
    case "video":
      return "bg-primary";
    case "shorts":
      return "bg-tertiary";
    case "shorts-generator":
      return "bg-secondary";
    case "trend-radar":
      return "bg-error";
  }
}

function getTargetPath(mode: HistoryMode): string {
  switch (mode) {
    case "video":
    case "shorts":
      return "/video-analizi";
    case "shorts-generator":
      return "/shorts";
    case "trend-radar":
      return "/trend-radar";
  }
}

export function TopNavBar() {
  const { collapsed } = useSidebar();
  const { history, removeRecord, markRecordSeen, setPendingRecord } = useHistory();
  const { theme, toggle: toggleTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [generatorSubTab, setGeneratorSubTab] = useState<SubTabKey>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
        setConfirmDeleteId(null);
      }
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleLoad = (record: typeof history[0]) => {
    const targetPath = getTargetPath(record.mode);
    setPendingRecord(record);

    if (pathname === targetPath) {
      // Same page — trigger re-consume via a state update
      // The page's useEffect will pick it up
    } else {
      router.push(targetPath);
    }

    setOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirmDeleteId === id) {
      removeRecord(id);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
    }
  };

  const handleHover = (record: typeof history[0]) => {
    if (!record.seen) {
      markRecordSeen(record.id);
    }
  };

  const getSubModeLabel = (subMode?: ShortsGeneratorHistorySubMode): string => {
    switch (subMode) {
      case "gaming-video": return "Videodan";
      case "gaming-free": return "Serbest";
      case "vibecoding": return "VibeCoding";
      default: return "";
    }
  };

  const getRecordLabel = (record: typeof history[0]) => {
    if (record.mode === "video") {
      return (record.gameName || "Video") + (record.episode ? ` — Bölüm ${record.episode}` : "");
    }
    if (record.mode === "shorts-generator") {
      const subLabel = getSubModeLabel(record.subMode);
      const name = record.gameName || "Shorts Generator";
      return subLabel ? `${name} (${subLabel})` : name;
    }
    if (record.mode === "trend-radar") {
      return record.gameName || "Trend Taraması";
    }
    return record.gameName || "Shorts Analizi";
  };

  const filteredHistory = (() => {
    let filtered = activeTab === "all" ? history : history.filter((r) => r.mode === activeTab);
    if (activeTab === "shorts-generator" && generatorSubTab !== "all") {
      filtered = filtered.filter((r) => r.subMode === generatorSubTab);
    }
    return filtered;
  })();

  const unseenTotal = history.filter((r) => !r.seen).length;
  const unseenByMode = (mode: HistoryMode) => history.filter((r) => r.mode === mode && !r.seen).length;

  return (
    <header
      className={`fixed top-0 right-0 h-16 glass-panel flex justify-end items-center px-8 z-40 transition-all duration-300 ease-in-out ${
        collapsed ? "left-[72px]" : "left-64"
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="h-9 w-9 rounded-full flex items-center justify-center hover:bg-surface-container-low transition-colors"
          title={theme === "dark" ? "Açık moda geç" : "Koyu moda geç"}
          aria-label="Tema değiştir"
        >
          <span className="material-symbols-outlined text-on-surface-variant text-[22px]">
            {theme === "dark" ? "light_mode" : "dark_mode"}
          </span>
        </button>

        {/* History Dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="relative h-9 w-9 rounded-full flex items-center justify-center hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-on-surface-variant text-[22px]">history</span>
            {unseenTotal > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary text-on-primary text-[9px] font-black rounded-full flex items-center justify-center">
                {unseenTotal > 9 ? "9+" : unseenTotal}
              </span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 top-12 w-[420px] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/[0.15] overflow-hidden">
              {/* Header */}
              <div className="px-4 py-3 border-b border-outline-variant/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">history</span>
                  <h4 className="text-[0.8125rem] font-bold">Geçmiş</h4>
                </div>
                <span className="text-[0.6875rem] text-on-surface-variant">{history.length} kayıt</span>
              </div>

              {/* Tabs */}
              <div className="px-3 pt-2 pb-1 flex gap-1 border-b border-outline-variant/10 overflow-x-auto">
                {TABS.map((tab) => {
                  const unseen =
                    tab.key === "all"
                      ? unseenTotal
                      : unseenByMode(tab.key as HistoryMode);
                  return (
                    <button
                      key={tab.key}
                      onClick={() => {
                        setActiveTab(tab.key);
                        setGeneratorSubTab("all");
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[0.6875rem] font-bold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                        activeTab === tab.key
                          ? "bg-primary/10 text-primary"
                          : "text-on-surface-variant hover:bg-surface-container-low"
                      }`}
                    >
                      {tab.label}
                      {unseen > 0 && (
                        <span className="w-4 h-4 bg-primary/20 text-primary text-[9px] font-black rounded-full flex items-center justify-center">
                          {unseen}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Sub-tabs for Shorts Generator */}
              {activeTab === "shorts-generator" && (
                <div className="px-3 pt-1.5 pb-1 flex gap-1 border-b border-outline-variant/10 overflow-x-auto">
                  {GENERATOR_SUB_TABS.map((sub) => (
                    <button
                      key={sub.key}
                      onClick={() => setGeneratorSubTab(sub.key)}
                      className={`px-2.5 py-1 rounded-md text-[0.625rem] font-bold transition-colors whitespace-nowrap ${
                        generatorSubTab === sub.key
                          ? "bg-secondary/10 text-secondary"
                          : "text-on-surface-variant/60 hover:bg-surface-container-low"
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}

              {/* List */}
              {filteredHistory.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <span className="material-symbols-outlined text-on-surface-variant/30 text-[32px]">inbox</span>
                  <p className="text-[0.8125rem] text-on-surface-variant mt-2">
                    {history.length === 0 ? "Henüz kayıt yok" : "Bu kategoride kayıt yok"}
                  </p>
                </div>
              ) : (
                <div className="max-h-[400px] overflow-y-auto">
                  {filteredHistory.map((record) => (
                    <div
                      key={record.id}
                      className="group flex items-center gap-3 px-4 py-3 hover:bg-primary/5 transition-colors border-b border-outline-variant/5 last:border-b-0"
                      onMouseEnter={() => handleHover(record)}
                    >
                      {/* Unseen dot */}
                      <div className="w-2 shrink-0 flex justify-center">
                        {!record.seen && (
                          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        )}
                      </div>
                      <span className={`material-symbols-outlined text-on-surface-variant/50 text-[18px] shrink-0`}>
                        {getModeIcon(record.mode)}
                      </span>
                      <button
                        onClick={() => handleLoad(record)}
                        className="flex-1 min-w-0 text-left"
                      >
                        <p className={`text-[0.8125rem] font-semibold text-on-surface truncate ${!record.seen ? "font-extrabold" : ""}`}>
                          {getRecordLabel(record)}
                        </p>
                        <p className="text-[0.6875rem] text-on-surface-variant flex items-center gap-2">
                          <span className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${getModeColor(record.mode)}`} />
                          {getModeLabel(record.mode)}
                          <span className="text-on-surface-variant/40">·</span>
                          {getRelativeTime(record.createdAt)}
                        </p>
                      </button>
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-on-surface-variant/50 hover:text-error shrink-0"
                        title={confirmDeleteId === record.id ? "Silmek için tekrar tıklayın" : "Sil"}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {confirmDeleteId === record.id ? "delete_forever" : "close"}
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile Avatar */}
        <div className="h-9 w-9 rounded-full overflow-hidden border-2 border-primary/20 bg-primary-fixed flex items-center justify-center">
          <span className="material-symbols-outlined text-primary text-[20px]">
            person
          </span>
        </div>
      </div>
    </header>
  );
}
