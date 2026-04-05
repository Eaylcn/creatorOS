import type { ContentCalendarItem } from "./types";

const STORAGE_KEY = "creatoros_content_calendar";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
}

/** Get all calendar items */
export function getCalendarItems(): ContentCalendarItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ContentCalendarItem[];
  } catch {
    return [];
  }
}

/** Get items for a specific date range */
export function getItemsByDateRange(start: string, end: string): ContentCalendarItem[] {
  return getCalendarItems().filter((item) => item.date >= start && item.date <= end);
}

/** Get items for a specific date */
export function getItemsByDate(date: string): ContentCalendarItem[] {
  return getCalendarItems().filter((item) => item.date === date);
}

/** Add a new calendar item */
export function addCalendarItem(
  params: Omit<ContentCalendarItem, "id" | "createdAt">
): ContentCalendarItem {
  const item: ContentCalendarItem = {
    id: generateId(),
    createdAt: new Date().toISOString(),
    ...params,
  };
  const items = getCalendarItems();
  items.push(item);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  return item;
}

/** Update an existing calendar item */
export function updateCalendarItem(
  id: string,
  updates: Partial<Omit<ContentCalendarItem, "id" | "createdAt">>
): ContentCalendarItem | null {
  const items = getCalendarItems();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  items[index] = { ...items[index], ...updates };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  return items[index];
}

/** Delete a calendar item */
export function deleteCalendarItem(id: string): void {
  const items = getCalendarItems().filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

/** Get week start (Monday) for a given date */
export function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Monday = 1
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Get month start for a given date */
export function getMonthStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** Format date as YYYY-MM-DD */
export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Get array of 7 dates starting from a Monday */
export function getWeekDates(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });
}

/** Get all dates in a month grid (includes padding from prev/next month for full weeks) */
export function getMonthGrid(year: number, month: number): Date[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // Start from the Monday of the week containing the 1st
  const start = getWeekStart(firstDay);

  // End on the Sunday of the week containing the last day
  const endDate = new Date(lastDay);
  const endDay = endDate.getDay();
  if (endDay !== 0) {
    endDate.setDate(endDate.getDate() + (7 - endDay));
  }

  const dates: Date[] = [];
  const current = new Date(start);
  while (current <= endDate) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
}
