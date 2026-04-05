"use client";

import { getWeekDates, formatDateKey, getItemsByDate } from "@/lib/content-calendar";
import { ContentCard } from "./ContentCard";
import type { ContentCalendarItem } from "@/lib/types";

const dayNames = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

interface WeeklyCalendarProps {
  weekStart: Date;
  items: ContentCalendarItem[];
  onEdit: (item: ContentCalendarItem) => void;
  onDelete: (id: string) => void;
  onAddToDate: (date: string) => void;
}

export function WeeklyCalendar({ weekStart, items, onEdit, onDelete, onAddToDate }: WeeklyCalendarProps) {
  const dates = getWeekDates(weekStart);
  const today = formatDateKey(new Date());

  return (
    <div className="grid grid-cols-7 gap-3">
      {dates.map((date, i) => {
        const dateKey = formatDateKey(date);
        const dayItems = items.filter((item) => item.date === dateKey);
        const isToday = dateKey === today;
        const isWeekend = i >= 5;

        return (
          <div
            key={dateKey}
            className={`min-h-[200px] rounded-xl p-3 flex flex-col ${
              isToday
                ? "bg-primary/5 ring-2 ring-primary/20"
                : isWeekend
                  ? "bg-surface-container-low/60"
                  : "bg-surface-container-low"
            }`}
          >
            {/* Day Header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em]">
                  {dayNames[i]}
                </span>
                <span
                  className={`text-[0.875rem] font-bold ${
                    isToday ? "text-primary" : "text-on-surface"
                  }`}
                >
                  {date.getDate()}
                </span>
              </div>
              <button
                onClick={() => onAddToDate(dateKey)}
                className="p-0.5 rounded-lg hover:bg-primary/10 text-on-surface-variant/50 hover:text-primary transition-colors"
                title="İçerik ekle"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 space-y-1.5">
              {dayItems.map((item) => (
                <ContentCard
                  key={item.id}
                  item={item}
                  compact
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </div>

            {/* Empty state */}
            {dayItems.length === 0 && (
              <button
                onClick={() => onAddToDate(dateKey)}
                className="flex-1 flex items-center justify-center text-on-surface-variant/30 hover:text-primary/40 transition-colors rounded-xl hover:bg-primary/5"
              >
                <span className="material-symbols-outlined text-[20px]">add_circle</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
