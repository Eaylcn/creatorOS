"use client";

import { useState, useEffect } from "react";

const SCAN_STEPS = [
  { icon: "travel_explore", text: "Web'de güncel trendler aranıyor...", duration: 4000 },
  { icon: "query_stats", text: "Gaming platformları taranıyor...", duration: 5000 },
  { icon: "monitoring", text: "Viral içerikler analiz ediliyor...", duration: 4000 },
  { icon: "auto_awesome", text: "İçerik fikirleri oluşturuluyor...", duration: 6000 },
  { icon: "rocket_launch", text: "Sonuçlar derleniyor...", duration: 3000 },
];

export function TrendScanLoader() {
  const [activeStep, setActiveStep] = useState(0);
  const [dots, setDots] = useState("");

  // Progress through steps
  useEffect(() => {
    const timeouts: NodeJS.Timeout[] = [];
    let cumulative = 0;

    SCAN_STEPS.forEach((step, i) => {
      if (i === 0) return; // First step is already active
      cumulative += step.duration;
      timeouts.push(
        setTimeout(() => setActiveStep(i), cumulative)
      );
    });

    return () => timeouts.forEach(clearTimeout);
  }, []);

  // Animated dots
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 space-y-6">
      {/* Radar animation */}
      <div className="flex justify-center">
        <div className="relative w-24 h-24">
          {/* Outer ring */}
          <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" style={{ animationDuration: "2s" }} />
          <div className="absolute inset-2 rounded-full border-2 border-primary/15 animate-ping" style={{ animationDuration: "2.5s", animationDelay: "0.3s" }} />
          <div className="absolute inset-4 rounded-full border-2 border-primary/10 animate-ping" style={{ animationDuration: "3s", animationDelay: "0.6s" }} />
          {/* Center icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-[24px] animate-pulse">
                radar
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-2 max-w-sm mx-auto">
        {SCAN_STEPS.map((step, i) => {
          const isActive = i === activeStep;
          const isDone = i < activeStep;

          return (
            <div
              key={i}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-500 ${
                isActive
                  ? "bg-primary/10 scale-[1.02]"
                  : isDone
                  ? "opacity-50"
                  : "opacity-25"
              }`}
            >
              <span className={`material-symbols-outlined text-[18px] transition-colors duration-300 ${
                isActive ? "text-primary" : isDone ? "text-primary/50" : "text-on-surface-variant/30"
              }`}>
                {isDone ? "check_circle" : step.icon}
              </span>
              <span className={`text-[0.8125rem] transition-colors duration-300 ${
                isActive ? "text-on-surface font-semibold" : isDone ? "text-on-surface-variant/60" : "text-on-surface-variant/30"
              }`}>
                {isActive ? step.text.replace("...", dots) : step.text.replace("...", isDone ? " ✓" : "")}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bottom hint */}
      <p className="text-[0.6875rem] text-on-surface-variant/50 text-center">
        Web araştırması yapılıyor, bu biraz zaman alabilir
      </p>
    </div>
  );
}
