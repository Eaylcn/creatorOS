"use client";

import { getMonthGrid, formatDateKey } from "@/lib/content-calendar";
import type { ContentCalendarItem, ContentType } from "@/lib/types";

const dayNames = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

const typeDot: Record<ContentType, string> = {
  Video: "bg-primary",
  Shorts: "bg-tertiary",
  Livestream: "bg-error",
};

interface MonthlyCalendarProps {
  year: number;
  month: number; // 0-indexed
  items: ContentCalendarItem[];
  onDateClick: (date: string) => void;
}

export function MonthlyCalendar({ year, month, items, onDateClick }: MonthlyCalendarProps) {
  const dates = getMonthGrid(year, month);
  const today = formatDateKey(new Date());

  return (
    <div>
      {/* Day headers */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {dayNames.map((name) => (
          <div
            key={name}
            className="text-center text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-[0.05em] py-2"
          >
            {name}
          </div>
        ))}
      </div>

      {/* Date grid */}
      <div className="grid grid-cols-7 gap-2">
        {dates.map((date) => {
          const dateKey = formatDateKey(date);
          const isCurrentMonth = date.getMonth() === month;
          const isToday = dateKey === today;
          const dayItems = items.filter((item) => item.date === dateKey);

          return (
            <button
              key={dateKey}
              onClick={() => onDateClick(dateKey)}
              className={`min-h-[80px] rounded-xl p-2 flex flex-col items-start transition-colors ${
                isToday
                  ? "bg-primary/5 ring-2 ring-primary/20"
                  : isCurrentMonth
                    ? "bg-surface-container-low hover:bg-surface-variant/50"
                    : "bg-surface-container-low/40 opacity-50"
              }`}
            >
              <span
                className={`text-[0.75rem] font-semibold ${
                  isToday
                    ? "text-primary"
                    : isCurrentMonth
                      ? "text-on-surface"
                      : "text-on-surface-variant/50"
                }`}
              >
                {date.getDate()}
              </span>

              {/* Content dots */}
              {dayItems.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {dayItems.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className={`w-2 h-2 rounded-full ${typeDot[item.contentType]}`}
                      title={`${item.contentType}: ${item.title}`}
                    />
                  ))}
                  {dayItems.length > 4 && (
                    <span className="text-[0.5rem] text-on-surface-variant font-medium">
                      +{dayItems.length - 4}
                    </span>
                  )}
                </div>
              )}

              {/* First item preview */}
              {dayItems.length > 0 && (
                <p className="text-[0.5625rem] text-on-surface-variant mt-1 truncate w-full text-left">
                  {dayItems[0].title}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 justify-center">
        {(["Video", "Shorts", "Livestream"] as ContentType[]).map((ct) => (
          <div key={ct} className="flex items-center gap-1.5">
            <div className={`w-2.5 h-2.5 rounded-full ${typeDot[ct]}`} />
            <span className="text-[0.6875rem] text-on-surface-variant">{ct}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
