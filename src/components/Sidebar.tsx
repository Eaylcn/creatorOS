"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "./SidebarContext";

const mainNavItems = [
  { href: "/dashboard", label: "Pano", icon: "dashboard" },
  { href: "/video-analizi", label: "Video Analizi", icon: "analytics" },
  { href: "/shorts", label: "Shorts Generator", icon: "auto_videocam" },
  { href: "/trend-radar", label: "Trend Radar", icon: "trending_up" },
  { href: "/icerik-takvimi", label: "İçerik Takvimi", icon: "calendar_month" },
  { href: "/rakip-analizi", label: "Rakip Analizi", icon: "query_stats" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { collapsed, toggle } = useSidebar();

  return (
    <aside
      className={`h-screen fixed left-0 top-0 bg-surface-container-low flex flex-col py-6 z-50 transition-all duration-300 ease-in-out ${
        collapsed ? "w-[72px] px-2" : "w-64 px-4"
      }`}
    >
      {/* Logo + Toggle */}
      <div className={`mb-10 ${collapsed ? "flex flex-col items-center gap-2" : "flex items-center justify-between px-2"}`}>
        {!collapsed && (
          <div>
            <h1 className="text-xl font-black text-on-surface tracking-tight">
              CreatorOS
            </h1>
            <p className="text-[0.6875rem] font-medium text-on-surface-variant uppercase tracking-[0.05em] mt-1">
              Pro Dashboard
            </p>
          </div>
        )}
        <button
          onClick={toggle}
          className="hover:bg-surface-variant/50 rounded-full p-1.5 text-on-surface-variant transition-colors flex items-center justify-center"
          title={collapsed ? "Genişlet" : "Daralt"}
        >
          <span className="material-symbols-outlined text-[20px]">
            {collapsed ? "menu" : "chevron_left"}
          </span>
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 space-y-1">
        {mainNavItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`flex items-center rounded-xl transition-colors duration-200 ${
                collapsed ? "justify-center px-0 py-3" : "px-4 py-3"
              } ${
                isActive
                  ? "bg-primary-fixed text-primary font-semibold border-l-4 border-primary"
                  : "text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50"
              }`}
            >
              <span className={`material-symbols-outlined text-[20px] ${collapsed ? "" : "mr-3"}`}>
                {item.icon}
              </span>
              {!collapsed && (
                <span className="text-[0.875rem] tracking-tight">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: Ayarlar (separated) */}
      <div className="border-t border-outline-variant/15 pt-3 space-y-2">
        <Link
          href="/ayarlar"
          title={collapsed ? "Ayarlar" : undefined}
          className={`flex items-center rounded-xl transition-colors duration-200 ${
            collapsed ? "justify-center px-0 py-3" : "px-4 py-3"
          } ${
            pathname === "/ayarlar"
              ? "bg-primary-fixed text-primary font-semibold border-l-4 border-primary"
              : "text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50"
          }`}
        >
          <span className={`material-symbols-outlined text-[20px] ${collapsed ? "" : "mr-3"}`}>
            settings
          </span>
          {!collapsed && (
            <span className="text-[0.875rem] tracking-tight">Ayarlar</span>
          )}
        </Link>

        {!collapsed && (
          <p className="text-[0.6875rem] text-on-surface-variant/70 text-center px-2 pt-2">
            Claude AI ile desteklenmektedir
          </p>
        )}
      </div>
    </aside>
  );
}
