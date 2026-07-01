"use client";

import { type ReactNode } from "react";
import { SidebarProvider, useSidebar } from "./SidebarContext";
import { HistoryProvider } from "./HistoryContext";
import { ThemeProvider } from "./ThemeContext";
import { Sidebar } from "./Sidebar";
import { TopNavBar } from "./TopNavBar";

function ShellInner({ children }: { children: ReactNode }) {
  const { collapsed } = useSidebar();

  return (
    <>
      <Sidebar />
      <TopNavBar />
      <main
        className={`mt-16 p-8 min-h-screen transition-all duration-300 ease-in-out ${
          collapsed ? "ml-[72px]" : "ml-64"
        }`}
      >
        {children}
      </main>
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <SidebarProvider>
        <HistoryProvider>
          <ShellInner>{children}</ShellInner>
        </HistoryProvider>
      </SidebarProvider>
    </ThemeProvider>
  );
}
