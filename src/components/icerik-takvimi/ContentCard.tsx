"use client";

import type { ContentCalendarItem, ContentStatus, ContentType } from "@/lib/types";

const typeConfig: Record<ContentType, { icon: string; color: string }> = {
  Video: { icon: "play_circle", color: "text-primary" },
  Shorts: { icon: "auto_videocam", color: "text-tertiary" },
  Livestream: { icon: "live_tv", color: "text-error" },
};

const statusConfig: Record<ContentStatus, { label: string; bg: string; text: string }> = {
  Fikir: { label: "Fikir", bg: "bg-on-surface-variant/10", text: "text-on-surface-variant" },
  Hazırlanıyor: { label: "Hazırlanıyor", bg: "bg-primary/10", text: "text-primary" },
  Çekildi: { label: "Çekildi", bg: "bg-tertiary/10", text: "text-tertiary" },
  Yayında: { label: "Yayında", bg: "bg-green-500/10", text: "text-green-700" },
};

interface ContentCardProps {
  item: ContentCalendarItem;
  compact?: boolean;
  onEdit?: (item: ContentCalendarItem) => void;
  onDelete?: (id: string) => void;
}

export function ContentCard({ item, compact = false, onEdit, onDelete }: ContentCardProps) {
  const type = typeConfig[item.contentType];
  const status = statusConfig[item.status];

  if (compact) {
    return (
      <button
        onClick={() => onEdit?.(item)}
        className="w-full text-left bg-surface-container-lowest rounded-xl px-3 py-2 hover:bg-primary/5 transition-colors group"
      >
        <div className="flex items-center gap-2">
          <span className={`material-symbols-outlined text-[14px] ${type.color}`}>
            {type.icon}
          </span>
          <span className="text-[0.75rem] text-on-surface font-medium truncate flex-1">
            {item.title || "Başlıksız"}
          </span>
        </div>
        {item.gameName && (
          <p className="text-[0.625rem] text-on-surface-variant mt-0.5 truncate pl-[22px]">
            {item.gameName}
          </p>
        )}
      </button>
    );
  }

  return (
    <div className="bg-surface-container-lowest rounded-xl p-4 hover:bg-primary/[0.02] transition-colors group">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`material-symbols-outlined text-[18px] ${type.color} shrink-0`}>
            {type.icon}
          </span>
          <h4 className="text-[0.875rem] font-semibold text-on-surface truncate">
            {item.title || "Başlıksız"}
          </h4>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          {onEdit && (
            <button
              onClick={() => onEdit(item)}
              className="p-1 rounded-lg hover:bg-surface-variant/50 text-on-surface-variant"
              title="Düzenle"
            >
              <span className="material-symbols-outlined text-[16px]">edit</span>
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(item.id)}
              className="p-1 rounded-lg hover:bg-error/10 text-on-surface-variant hover:text-error"
              title="Sil"
            >
              <span className="material-symbols-outlined text-[16px]">delete</span>
            </button>
          )}
        </div>
      </div>

      {item.gameName && (
        <p className="text-[0.75rem] text-on-surface-variant mt-1 pl-[26px]">{item.gameName}</p>
      )}

      <div className="flex items-center gap-2 mt-2 pl-[26px]">
        <span className={`text-[0.625rem] font-semibold uppercase tracking-[0.05em] px-2 py-0.5 rounded-full ${status.bg} ${status.text}`}>
          {status.label}
        </span>
        <span className="text-[0.625rem] text-on-surface-variant/60 uppercase tracking-[0.05em]">
          {item.contentType}
        </span>
      </div>

      {item.notes && (
        <p className="text-[0.75rem] text-on-surface-variant/80 mt-2 pl-[26px] line-clamp-2">
          {item.notes}
        </p>
      )}
    </div>
  );
}
