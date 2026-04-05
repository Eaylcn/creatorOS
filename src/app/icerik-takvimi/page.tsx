"use client";

import { useState, useEffect, useCallback } from "react";
import { WeeklyCalendar } from "@/components/icerik-takvimi/WeeklyCalendar";
import { MonthlyCalendar } from "@/components/icerik-takvimi/MonthlyCalendar";
import { ContentModal } from "@/components/icerik-takvimi/ContentModal";
import { ContentCard } from "@/components/icerik-takvimi/ContentCard";
import {
  getCalendarItems,
  addCalendarItem,
  updateCalendarItem,
  deleteCalendarItem,
  getWeekStart,
  formatDateKey,
  getWeekDates,
} from "@/lib/content-calendar";
import type { ContentCalendarItem, ContentType, WeeklyPlanResponse, WeeklyPlanSuggestion } from "@/lib/types";

type ViewMode = "weekly" | "monthly";

const monthNames = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
];

export default function ContentCalendarPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("weekly");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [items, setItems] = useState<ContentCalendarItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ContentCalendarItem | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState<string>("");

  // AI Plan state
  const [weeklyGoal, setWeeklyGoal] = useState("");
  const [focusGames, setFocusGames] = useState("");
  const [preferredTypes, setPreferredTypes] = useState<ContentType[]>(["Video", "Shorts"]);
  const [useTrendData, setUseTrendData] = useState(false);
  const [aiPlanLoading, setAiPlanLoading] = useState(false);
  const [aiPlanResult, setAiPlanResult] = useState<WeeklyPlanResponse | null>(null);
  const [aiPlanError, setAiPlanError] = useState<string | null>(null);
  const [showAiPanel, setShowAiPanel] = useState(false);

  const refreshItems = useCallback(() => {
    setItems(getCalendarItems());
  }, []);

  useEffect(() => {
    refreshItems();
  }, [refreshItems]);

  const weekStart = getWeekStart(currentDate);

  // Navigation
  const navigatePrev = () => {
    const d = new Date(currentDate);
    if (viewMode === "weekly") {
      d.setDate(d.getDate() - 7);
    } else {
      d.setMonth(d.getMonth() - 1);
    }
    setCurrentDate(d);
  };

  const navigateNext = () => {
    const d = new Date(currentDate);
    if (viewMode === "weekly") {
      d.setDate(d.getDate() + 7);
    } else {
      d.setMonth(d.getMonth() + 1);
    }
    setCurrentDate(d);
  };

  const goToToday = () => setCurrentDate(new Date());

  // CRUD
  const handleSave = (data: Omit<ContentCalendarItem, "id" | "createdAt">) => {
    if (editingItem) {
      updateCalendarItem(editingItem.id, data);
    } else {
      addCalendarItem(data);
    }
    refreshItems();
    setEditingItem(null);
  };

  const handleEdit = (item: ContentCalendarItem) => {
    setEditingItem(item);
    setModalDefaultDate(item.date);
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteCalendarItem(id);
    refreshItems();
  };

  const handleAddToDate = (date: string) => {
    setEditingItem(null);
    setModalDefaultDate(date);
    setModalOpen(true);
  };

  const handleDateClick = (date: string) => {
    // In monthly view, switch to weekly and navigate to that week
    const d = new Date(date + "T00:00:00");
    setCurrentDate(d);
    setViewMode("weekly");
  };

  // AI Plan
  const handleAiPlan = async () => {
    setAiPlanLoading(true);
    setAiPlanError(null);
    setAiPlanResult(null);

    const weekDates = getWeekDates(weekStart);
    const weekEnd = weekDates[6];
    const existingItems = items.filter(
      (item) => item.date >= formatDateKey(weekStart) && item.date <= formatDateKey(weekEnd)
    );

    try {
      const res = await fetch("/api/plan-week", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekStart: formatDateKey(weekStart),
          weeklyGoal: weeklyGoal.trim(),
          focusGames: focusGames
            .split(",")
            .map((g) => g.trim())
            .filter(Boolean),
          preferredTypes,
          existingItems,
          trendData: useTrendData ? getTrendSummary() : undefined,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "AI plan oluşturma başarısız oldu.");
      }

      const data: WeeklyPlanResponse = await res.json();
      setAiPlanResult(data);
    } catch (err: unknown) {
      setAiPlanError(err instanceof Error ? err.message : "Bilinmeyen hata oluştu.");
    } finally {
      setAiPlanLoading(false);
    }
  };

  const handleAcceptSuggestion = (suggestion: WeeklyPlanSuggestion) => {
    addCalendarItem({
      date: suggestion.date,
      title: suggestion.title,
      contentType: suggestion.contentType,
      gameName: suggestion.gameName,
      status: "Fikir",
      notes: `AI Önerisi: ${suggestion.reason}\nHook: ${suggestion.hook}`,
    });
    refreshItems();
  };

  // Production rhythm stats
  const weekDates = getWeekDates(weekStart);
  const weekEndDate = weekDates[6];
  const weekItems = items.filter(
    (item) => item.date >= formatDateKey(weekStart) && item.date <= formatDateKey(weekEndDate)
  );
  const publishedCount = weekItems.filter((item) => item.status === "Yayında").length;
  const totalCount = weekItems.length;

  // Title based on view
  const getTitle = () => {
    if (viewMode === "weekly") {
      const start = weekDates[0];
      const end = weekDates[6];
      const sameMonth = start.getMonth() === end.getMonth();
      if (sameMonth) {
        return `${start.getDate()} - ${end.getDate()} ${monthNames[start.getMonth()]} ${start.getFullYear()}`;
      }
      return `${start.getDate()} ${monthNames[start.getMonth()]} - ${end.getDate()} ${monthNames[end.getMonth()]} ${end.getFullYear()}`;
    }
    return `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-on-surface tracking-tight">İçerik Takvimi</h1>
          <p className="text-[0.875rem] text-on-surface-variant mt-1">
            Haftalık ve aylık içerik planlamanı yönet, AI ile optimize et.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingItem(null);
            setModalDefaultDate(formatDateKey(new Date()));
            setModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 btn-primary-gradient text-on-primary rounded-xl text-[0.8125rem] font-semibold hover:opacity-90 transition-opacity"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Yeni İçerik
        </button>
      </div>

      {/* Navigation + View Toggle */}
      <div className="flex items-center justify-between bg-surface-container-lowest rounded-xl p-4">
        <div className="flex items-center gap-3">
          <button
            onClick={navigatePrev}
            className="p-2 rounded-xl hover:bg-surface-variant/50 text-on-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
          </button>
          <h2 className="text-[1rem] font-bold text-on-surface min-w-[280px] text-center">
            {getTitle()}
          </h2>
          <button
            onClick={navigateNext}
            className="p-2 rounded-xl hover:bg-surface-variant/50 text-on-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>
          <button
            onClick={goToToday}
            className="ml-2 px-3 py-1.5 text-[0.75rem] font-semibold text-primary bg-primary/10 rounded-full hover:bg-primary/20 transition-colors"
          >
            Bugün
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* AI Plan Button */}
          <button
            onClick={() => setShowAiPanel(!showAiPanel)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-[0.8125rem] font-medium transition-colors ${
              showAiPanel
                ? "bg-primary text-on-primary"
                : "bg-primary/10 text-primary hover:bg-primary/20"
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
            AI Plan
          </button>

          {/* View Toggle */}
          <div className="flex bg-surface-container-low rounded-xl p-1">
            <button
              onClick={() => setViewMode("weekly")}
              className={`px-4 py-1.5 rounded-lg text-[0.8125rem] font-medium transition-colors ${
                viewMode === "weekly"
                  ? "bg-surface-container-lowest text-on-surface shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              Haftalık
            </button>
            <button
              onClick={() => setViewMode("monthly")}
              className={`px-4 py-1.5 rounded-lg text-[0.8125rem] font-medium transition-colors ${
                viewMode === "monthly"
                  ? "bg-surface-container-lowest text-on-surface shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              Aylık
            </button>
          </div>
        </div>
      </div>

      {/* Production Rhythm Stats (Weekly view only) */}
      {viewMode === "weekly" && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-surface-container-lowest rounded-xl p-4">
            <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em]">
              Planlanan
            </p>
            <p className="text-2xl font-black text-on-surface mt-1">{totalCount}</p>
          </div>
          <div className="bg-surface-container-lowest rounded-xl p-4">
            <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em]">
              Yayında
            </p>
            <p className="text-2xl font-black text-green-700 mt-1">{publishedCount}</p>
          </div>
          <div className="bg-surface-container-lowest rounded-xl p-4">
            <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em]">
              Tamamlanma
            </p>
            <p className="text-2xl font-black text-primary mt-1">
              {totalCount > 0 ? Math.round((publishedCount / totalCount) * 100) : 0}%
            </p>
          </div>
        </div>
      )}

      {/* AI Plan Panel */}
      {showAiPanel && viewMode === "weekly" && (
        <div className="bg-surface-container-lowest rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-primary text-[20px]">auto_awesome</span>
            <h3 className="text-[0.9375rem] font-bold text-on-surface">AI Haftalık Plan Önerisi</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em] mb-1.5 block">
                Haftalık Hedef
              </label>
              <input
                type="text"
                value={weeklyGoal}
                onChange={(e) => setWeeklyGoal(e.target.value)}
                placeholder="Bu hafta neye odaklanmak istiyorsun?"
                className="w-full bg-surface-container-low rounded-xl px-4 py-3 text-[0.875rem] text-on-surface placeholder:text-on-surface-variant/50 outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em] mb-1.5 block">
                Odak Oyunlar
              </label>
              <input
                type="text"
                value={focusGames}
                onChange={(e) => setFocusGames(e.target.value)}
                placeholder="Virgülle ayır (ör: Crimson Desert, GTA VI)"
                className="w-full bg-surface-container-low rounded-xl px-4 py-3 text-[0.875rem] text-on-surface placeholder:text-on-surface-variant/50 outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <label className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em] mb-2 block">
                  İçerik Türleri
                </label>
                <div className="flex gap-2">
                  {(["Video", "Shorts", "Livestream"] as ContentType[]).map((ct) => (
                    <button
                      key={ct}
                      onClick={() =>
                        setPreferredTypes((prev) =>
                          prev.includes(ct) ? prev.filter((t) => t !== ct) : [...prev, ct]
                        )
                      }
                      className={`px-3 py-1.5 rounded-full text-[0.75rem] font-medium transition-colors ${
                        preferredTypes.includes(ct)
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container-low text-on-surface-variant"
                      }`}
                    >
                      {ct}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => setUseTrendData(!useTrendData)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[0.75rem] font-medium transition-colors ${
                    useTrendData
                      ? "bg-tertiary/10 text-tertiary"
                      : "bg-surface-container-low text-on-surface-variant"
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">trending_up</span>
                  Trend Verisi Kullan
                </button>
              </div>
            </div>

            <button
              onClick={handleAiPlan}
              disabled={aiPlanLoading}
              className="flex items-center gap-2 px-6 py-2.5 btn-primary-gradient text-on-primary rounded-xl text-[0.8125rem] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {aiPlanLoading ? (
                <>
                  <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                  Plan Oluşturuluyor...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                  Plan Oluştur
                </>
              )}
            </button>
          </div>

          {/* AI Plan Error */}
          {aiPlanError && (
            <div className="bg-error/10 text-error rounded-xl px-4 py-3 text-[0.8125rem] flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">error</span>
              {aiPlanError}
            </div>
          )}

          {/* AI Plan Results */}
          {aiPlanResult && (
            <div className="space-y-4 pt-2">
              {/* Strategy */}
              <div className="bg-primary/5 rounded-xl p-4">
                <p className="text-[0.6875rem] font-semibold text-primary uppercase tracking-[0.05em] mb-1">
                  Haftalık Strateji
                </p>
                <p className="text-[0.875rem] text-on-surface">{aiPlanResult.weeklyStrategy}</p>
              </div>

              {/* Rhythm Tip */}
              {aiPlanResult.rhythmTip && (
                <div className="bg-tertiary/5 rounded-xl p-4">
                  <p className="text-[0.6875rem] font-semibold text-tertiary uppercase tracking-[0.05em] mb-1">
                    Ritim İpucu
                  </p>
                  <p className="text-[0.875rem] text-on-surface">{aiPlanResult.rhythmTip}</p>
                </div>
              )}

              {/* Suggestions */}
              <div>
                <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em] mb-3">
                  Önerilen İçerikler
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {(aiPlanResult.suggestions ?? []).map((suggestion, i) => (
                    <div
                      key={i}
                      className="bg-surface-container-low rounded-xl p-4 flex flex-col"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[0.75rem] font-semibold text-primary">
                          {new Date(suggestion.date + "T00:00:00").toLocaleDateString("tr-TR", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        <span className="text-[0.625rem] font-semibold text-on-surface-variant/60 uppercase">
                          {suggestion.contentType}
                        </span>
                      </div>
                      <h4 className="text-[0.875rem] font-semibold text-on-surface mb-1">
                        {suggestion.title}
                      </h4>
                      {suggestion.gameName && (
                        <p className="text-[0.75rem] text-on-surface-variant mb-1">{suggestion.gameName}</p>
                      )}
                      <p className="text-[0.75rem] text-on-surface-variant/80 mb-2 flex-1">
                        {suggestion.reason}
                      </p>
                      {suggestion.hook && (
                        <p className="text-[0.75rem] text-primary/80 italic mb-3">
                          Hook: &quot;{suggestion.hook}&quot;
                        </p>
                      )}
                      <button
                        onClick={() => handleAcceptSuggestion(suggestion)}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 bg-primary/10 text-primary rounded-xl text-[0.75rem] font-semibold hover:bg-primary/20 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px]">add</span>
                        Takvime Ekle
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Calendar View */}
      {viewMode === "weekly" ? (
        <WeeklyCalendar
          weekStart={weekStart}
          items={items}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onAddToDate={handleAddToDate}
        />
      ) : (
        <MonthlyCalendar
          year={currentDate.getFullYear()}
          month={currentDate.getMonth()}
          items={items}
          onDateClick={handleDateClick}
        />
      )}

      {/* Day Detail Panel (Monthly view — when clicking a date shows items) */}
      {viewMode === "monthly" && (
        <div className="bg-surface-container-lowest rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[0.9375rem] font-bold text-on-surface">
              {currentDate.toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </h3>
            <button
              onClick={() => handleAddToDate(formatDateKey(currentDate))}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[0.75rem] font-semibold text-primary bg-primary/10 rounded-xl hover:bg-primary/20 transition-colors"
            >
              <span className="material-symbols-outlined text-[14px]">add</span>
              İçerik Ekle
            </button>
          </div>
          {items.filter((item) => item.date === formatDateKey(currentDate)).length > 0 ? (
            <div className="space-y-2">
              {items
                .filter((item) => item.date === formatDateKey(currentDate))
                .map((item) => (
                  <ContentCard
                    key={item.id}
                    item={item}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
            </div>
          ) : (
            <p className="text-[0.875rem] text-on-surface-variant/50 text-center py-8">
              Bu tarihte planlanmış içerik yok.
            </p>
          )}
        </div>
      )}

      {/* Modal */}
      <ContentModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSave}
        onDelete={handleDelete}
        initialData={editingItem}
        defaultDate={modalDefaultDate}
      />
    </div>
  );
}

/** Get latest trend radar summary from localStorage */
function getTrendSummary(): string {
  try {
    const raw = localStorage.getItem("creatoros_analysis_history");
    if (!raw) return "";
    const records = JSON.parse(raw) as Array<{ mode: string; result: { weeklySummary?: string; trends?: Array<{ title: string; reason: string }> } }>;
    const trendRecords = records
      .filter((r) => r.mode === "trend-radar")
      .sort((a, b) => 0); // already sorted by time
    if (trendRecords.length === 0) return "";
    const latest = trendRecords[0];
    const trends = (latest.result?.trends ?? []).map((t) => `${t.title}: ${t.reason}`).join("; ");
    const summary = latest.result?.weeklySummary ?? "";
    return `Son Trend Özeti: ${summary}. Trendler: ${trends}`;
  } catch {
    return "";
  }
}
