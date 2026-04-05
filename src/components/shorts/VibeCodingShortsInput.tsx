"use client";

import { useState, useEffect, useRef } from "react";
import type { Project } from "@/lib/types";

const VIBECODING_TYPES = [
  { label: "Etkileşim / Anket", icon: "poll" },
  { label: "Mekanik Tanıtım", icon: "sports_esports" },
  { label: "Devlog", icon: "terminal" },
  { label: "Viral Deney", icon: "science" },
];

interface VibeCodingShortsInputProps {
  projectName: string;
  onProjectNameChange: (v: string) => void;
  prompt: string;
  onPromptChange: (v: string) => void;
  shortsType: string;
  onShortsTypeChange: (v: string) => void;
  notes: string;
  onNotesChange: (v: string) => void;
  webSearchEnabled: boolean;
  onWebSearchToggle: (v: boolean) => void;
  selectedProject: Project | null;
  onProjectSelect: (p: Project | null) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export function VibeCodingShortsInput({
  projectName,
  onProjectNameChange,
  prompt,
  onPromptChange,
  shortsType,
  onShortsTypeChange,
  notes,
  onNotesChange,
  webSearchEnabled,
  onWebSearchToggle,
  selectedProject,
  onProjectSelect,
  onGenerate,
  isGenerating,
}: VibeCodingShortsInputProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const canGenerate = projectName.trim().length > 0 || prompt.trim().length > 0;

  useEffect(() => {
    try {
      const raw = localStorage.getItem("creatoros_projects");
      if (raw) setProjects(JSON.parse(raw));
    } catch { /* ignore */ }
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [dropdownOpen]);

  const handleProjectSelect = (project: Project) => {
    onProjectSelect(project);
    onProjectNameChange(project.name);
    setDropdownOpen(false);
  };

  const handleClearProject = () => {
    onProjectSelect(null);
    onProjectNameChange("");
  };

  return (
    <section className="mb-12">
      <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined">code</span>
          </div>
          <h3 className="text-xl font-bold">VibeCoding Shorts</h3>
        </div>

        <div className="space-y-4">
          {/* Project Picker */}
          {projects.length > 0 && (
            <div ref={dropdownRef} className="relative">
              <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-2 uppercase tracking-widest">
                Proje Seçimi
              </p>
              {selectedProject ? (
                <div className="flex items-center gap-3 bg-primary/5 rounded-xl p-4">
                  <span className="material-symbols-outlined text-primary text-[20px]">folder_special</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[0.875rem] font-semibold text-on-surface">{selectedProject.name}</p>
                    <p className="text-[0.6875rem] text-on-surface-variant truncate">
                      {selectedProject.devStage}{selectedProject.description ? ` — ${selectedProject.description}` : ""}
                    </p>
                  </div>
                  <button
                    onClick={handleClearProject}
                    className="text-on-surface-variant/50 hover:text-error transition-colors shrink-0"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="w-full bg-surface-container-low rounded-xl p-4 text-left text-[0.875rem] text-on-surface-variant/50 hover:bg-surface-container-low/80 transition-colors flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">folder_special</span>
                    Kayıtlı projelerden seç...
                  </span>
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                </button>
              )}

              {dropdownOpen && !selectedProject && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/[0.15] overflow-hidden z-20 max-h-[240px] overflow-y-auto">
                  {projects.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleProjectSelect(p)}
                      className="w-full px-4 py-3 text-left hover:bg-primary/5 transition-colors flex items-center gap-3 border-b border-outline-variant/5 last:border-b-0"
                    >
                      <span className="material-symbols-outlined text-primary/50 text-[18px]">folder_special</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[0.8125rem] font-semibold text-on-surface">{p.name}</p>
                        <p className="text-[0.6875rem] text-on-surface-variant truncate">
                          {p.devStage}{p.description ? ` — ${p.description}` : ""}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <input
            type="text"
            value={projectName}
            onChange={(e) => {
              onProjectNameChange(e.target.value);
              if (selectedProject && e.target.value !== selectedProject.name) {
                onProjectSelect(null);
              }
            }}
            className="w-full bg-surface-container-low border-none rounded-xl p-4 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
            placeholder={projects.length > 0 ? "Veya proje adını elle girin..." : "Proje adı (ör: Pixel Dungeon, Space Shooter)"}
          />

          <textarea
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            className="w-full bg-surface-container-low border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/50 resize-none text-[0.875rem] outline-none"
            placeholder="Bu Shorts'ta ne göstermek istiyorsun?"
            rows={3}
          />

          <div>
            <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-3 uppercase tracking-widest">
              Shorts Türü
            </p>
            <div className="flex flex-wrap gap-2">
              {VIBECODING_TYPES.map((type) => (
                <button
                  key={type.label}
                  onClick={() => onShortsTypeChange(shortsType === type.label ? "" : type.label)}
                  className={`px-4 py-2 rounded-full text-[0.6875rem] font-bold transition-colors flex items-center gap-2 ${
                    shortsType === type.label
                      ? "bg-primary-fixed text-on-primary-fixed-variant"
                      : "bg-surface-container-low text-on-surface-variant hover:bg-primary-fixed hover:text-on-primary-fixed-variant"
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{type.icon}</span>
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            className="w-full bg-surface-container-low border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/50 resize-none text-[0.875rem] outline-none"
            placeholder="Ek notlar (opsiyonel)..."
            rows={2}
          />
        </div>

        <div className="flex items-center justify-between mt-6">
          {/* Web Search Toggle */}
          <button
            type="button"
            onClick={() => onWebSearchToggle(!webSearchEnabled)}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-[0.8125rem] font-semibold transition-colors ${
              webSearchEnabled
                ? "bg-primary/10 text-primary"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-low/80"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">travel_explore</span>
            Web Araştırması
            <span
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                webSearchEnabled ? "bg-primary" : "bg-outline-variant/30"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                  webSearchEnabled ? "translate-x-4" : "translate-x-1"
                }`}
              />
            </span>
          </button>

          <button
            onClick={onGenerate}
            disabled={!canGenerate || isGenerating}
            className="btn-primary-gradient text-on-primary px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                Üretiliyor...
              </>
            ) : (
              <>
                Shorts Fikirleri Üret
                <span className="material-symbols-outlined">rocket_launch</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
