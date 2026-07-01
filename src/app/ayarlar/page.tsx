"use client";

import { useState, useEffect } from "react";
import type { Project, DevStage } from "@/lib/types";

// Types
interface DictionaryEntry {
  wrong: string;
  correct: string;
}

interface Dictionary {
  id: string;
  name: string;
  entries: DictionaryEntry[];
}

interface SocialLinks {
  [key: string]: string;
}

interface CustomLink {
  id: string;
  title: string;
  url: string;
}

interface SavedNote {
  id: string;
  name: string;
  content: string;
}

// localStorage helpers
function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export default function AyarlarPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-10">
        <h2 className="text-[2.5rem] font-extrabold tracking-tight text-on-surface mb-2 leading-tight">
          Ayarlar
        </h2>
        <p className="text-on-surface-variant font-medium text-[0.875rem]">
          Sosyal medya bağlantılarınızı, sözlüklerinizi ve projelerinizi yönetin.
        </p>
      </div>

      <div className="space-y-8">
        <SocialMediaSection />
        <CustomLinksSection />
        <ThumbnailDefaultSection />
        <SavedNotesSection />
        <DictionarySection />
        <ProjectsSection />
        <APISettingsSection />
      </div>
    </div>
  );
}

function CustomLinksSection() {
  const [links, setLinks] = useState<CustomLink[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");

  useEffect(() => {
    setLinks(loadFromStorage("creatoros_custom_links", []));
  }, []);

  const save = (updated: CustomLink[]) => {
    setLinks(updated);
    saveToStorage("creatoros_custom_links", updated);
  };

  const addLink = () => {
    if (!newTitle.trim() || !newUrl.trim()) return;
    save([...links, { id: Date.now().toString(), title: newTitle.trim(), url: newUrl.trim() }]);
    setNewTitle("");
    setNewUrl("");
  };

  const removeLink = (id: string) => {
    save(links.filter((l) => l.id !== id));
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
      <div className="flex items-center gap-3 mb-6">
        <span className="material-symbols-outlined text-primary">add_link</span>
        <h3 className="text-lg font-bold">Özel Linkler</h3>
      </div>
      <p className="text-[0.6875rem] text-on-surface-variant mb-6">
        Açıklamalara eklemek istediğiniz özel linkleri buraya ekleyin. Sosyal medya dışındaki linkler (ör: bağış, merch, affiliate) için kullanın.
      </p>

      {/* Existing Links */}
      {links.length > 0 && (
        <div className="space-y-2 mb-4">
          {links.map((link) => (
            <div
              key={link.id}
              className="flex items-center gap-3 bg-surface-container-low rounded-xl px-4 py-3"
            >
              <span className="material-symbols-outlined text-primary text-[18px]">link</span>
              <span className="text-[0.875rem] font-medium text-on-surface min-w-[120px] shrink-0">
                {link.title}
              </span>
              <span className="text-[0.8125rem] text-on-surface-variant truncate flex-1">
                {link.url}
              </span>
              <button
                onClick={() => removeLink(link.id)}
                className="text-on-surface-variant/40 hover:text-error transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add New Link */}
      <div className="flex gap-3">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addLink()}
          className="w-40 shrink-0 bg-surface-container-low border-none rounded-xl px-4 py-3 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
          placeholder="Başlık (ör: Bağış)"
        />
        <input
          type="url"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addLink()}
          className="flex-1 bg-surface-container-low border-none rounded-xl px-4 py-3 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
          placeholder="Link (ör: https://tiplink.com/kanal)"
        />
        <button
          onClick={addLink}
          className="btn-primary-gradient text-on-primary px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center gap-2 shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Ekle
        </button>
      </div>
    </div>
  );
}

function SavedNotesSection() {
  const [notes, setNotes] = useState<SavedNote[]>([]);
  const [newName, setNewName] = useState("");
  const [newContent, setNewContent] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setNotes(loadFromStorage("creatoros_saved_notes", []));
  }, []);

  const save = (updated: SavedNote[]) => {
    setNotes(updated);
    saveToStorage("creatoros_saved_notes", updated);
  };

  const addNote = () => {
    if (!newName.trim() || !newContent.trim()) return;
    const note: SavedNote = {
      id: Date.now().toString(),
      name: newName.trim(),
      content: newContent.trim(),
    };
    save([...notes, note]);
    setNewName("");
    setNewContent("");
  };

  const deleteNote = (id: string) => {
    save(notes.filter((n) => n.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const updateNoteContent = (id: string, content: string) => {
    save(notes.map((n) => (n.id === id ? { ...n, content } : n)));
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
      <div className="flex items-center gap-3 mb-6">
        <span className="material-symbols-outlined text-primary">sticky_note_2</span>
        <h3 className="text-lg font-bold">Kayıtlı Notlar</h3>
      </div>
      <p className="text-[0.6875rem] text-on-surface-variant mb-6">
        Video analizi sırasında &quot;Ek Notlar&quot; alanında kullanmak üzere hazır notlar kaydedin. Her analizde tek tıkla ekleyin.
      </p>

      {/* Existing Notes */}
      {notes.length > 0 && (
        <div className="space-y-3 mb-6">
          {notes.map((note) => (
            <div
              key={note.id}
              className="bg-surface-container-low rounded-xl border border-outline-variant/[0.15] overflow-hidden"
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => setExpandedId(expandedId === note.id ? null : note.id)}
                onKeyDown={(e) => e.key === "Enter" && setExpandedId(expandedId === note.id ? null : note.id)}
                className="w-full flex items-center justify-between p-4 hover:bg-surface-variant/30 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    {expandedId === note.id ? "expand_less" : "expand_more"}
                  </span>
                  <h4 className="font-bold text-[0.875rem] text-on-surface">{note.name}</h4>
                  <span className="text-[0.75rem] text-on-surface-variant/60 truncate max-w-[300px]">
                    {note.content.slice(0, 60)}{note.content.length > 60 ? "..." : ""}
                  </span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                  className="text-error text-[0.6875rem] font-bold hover:underline"
                >
                  Sil
                </button>
              </div>
              {expandedId === note.id && (
                <div className="px-4 pb-4 border-t border-outline-variant/[0.15]">
                  <textarea
                    value={note.content}
                    onChange={(e) => updateNoteContent(note.id, e.target.value)}
                    className="w-full bg-surface-container-lowest border-none rounded-xl p-3 mt-3 text-on-surface text-[0.8125rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50 resize-none"
                    rows={3}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add New Note */}
      <div className="space-y-3">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
          placeholder='Not adı (ör: "Sponsor notu", "Genel hatırlatma")'
        />
        <textarea
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50 resize-none"
          placeholder="Not içeriği..."
          rows={3}
        />
        <button
          onClick={addNote}
          disabled={!newName.trim() || !newContent.trim()}
          className="btn-primary-gradient text-on-primary px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Not Kaydet
        </button>
      </div>
    </div>
  );
}

function SocialMediaSection() {
  const platforms = [
    { key: "youtube", label: "YouTube", icon: "smart_display" },
    { key: "x", label: "X (Twitter)", icon: "tag" },
    { key: "instagram", label: "Instagram", icon: "photo_camera" },
    { key: "discord", label: "Discord", icon: "forum" },
    { key: "twitch", label: "Twitch", icon: "live_tv" },
    { key: "kick", label: "Kick", icon: "videocam" },
    { key: "tiktok", label: "TikTok", icon: "music_note" },
  ];

  const [links, setLinks] = useState<SocialLinks>({});

  useEffect(() => {
    setLinks(loadFromStorage("creatoros_social_links", {}));
  }, []);

  const updateLink = (key: string, value: string) => {
    const updated = { ...links, [key]: value };
    setLinks(updated);
    saveToStorage("creatoros_social_links", updated);
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
      <div className="flex items-center gap-3 mb-6">
        <span className="material-symbols-outlined text-primary">link</span>
        <h3 className="text-lg font-bold">Sosyal Medya Linkleri</h3>
      </div>
      <p className="text-[0.6875rem] text-on-surface-variant mb-6">
        Bu linkler her açıklamaya otomatik olarak eklenecektir.
      </p>
      <div className="space-y-3">
        {platforms.map((p) => (
          <div key={p.key} className="flex items-center gap-3">
            <span className="material-symbols-outlined text-on-surface-variant text-[20px] w-6">
              {p.icon}
            </span>
            <span className="text-[0.875rem] font-medium text-on-surface w-28 shrink-0">
              {p.label}
            </span>
            <input
              type="url"
              value={links[p.key] || ""}
              onChange={(e) => updateLink(p.key, e.target.value)}
              className="flex-1 bg-surface-container-low border-none rounded-xl px-4 py-3 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
              placeholder={`${p.label} linkinizi girin...`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function DictionarySection() {
  const [dictionaries, setDictionaries] = useState<Dictionary[]>([]);
  const [newDictName, setNewDictName] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setDictionaries(loadFromStorage("creatoros_dictionaries", []));
  }, []);

  const save = (updated: Dictionary[]) => {
    setDictionaries(updated);
    saveToStorage("creatoros_dictionaries", updated);
  };

  const addDictionary = () => {
    if (!newDictName.trim()) return;
    const newDict: Dictionary = {
      id: Date.now().toString(),
      name: newDictName.trim(),
      entries: [],
    };
    save([...dictionaries, newDict]);
    setNewDictName("");
    setExpandedId(newDict.id);
  };

  const deleteDictionary = (id: string) => {
    save(dictionaries.filter((d) => d.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const addEntry = (dictId: string, wrong: string, correct: string) => {
    if (!wrong.trim() || !correct.trim()) return;
    save(
      dictionaries.map((d) =>
        d.id === dictId
          ? { ...d, entries: [...d.entries, { wrong: wrong.trim(), correct: correct.trim() }] }
          : d
      )
    );
  };

  const removeEntry = (dictId: string, entryIndex: number) => {
    save(
      dictionaries.map((d) =>
        d.id === dictId
          ? { ...d, entries: d.entries.filter((_, i) => i !== entryIndex) }
          : d
      )
    );
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
      <div className="flex items-center gap-3 mb-6">
        <span className="material-symbols-outlined text-primary">spellcheck</span>
        <h3 className="text-lg font-bold">Sözlükler</h3>
      </div>
      <p className="text-[0.6875rem] text-on-surface-variant mb-6">
        SBV altyazı hatalarını düzeltmek için sözlükler oluşturun. Analiz sırasında istediğiniz sözlükleri seçebilirsiniz.
      </p>

      {/* Add Dictionary */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          value={newDictName}
          onChange={(e) => setNewDictName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addDictionary()}
          className="flex-1 bg-surface-container-low border-none rounded-xl px-4 py-3 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
          placeholder='Sözlük adı girin (ör: "Crimson Desert Sözlüğü")'
        />
        <button
          onClick={addDictionary}
          className="btn-primary-gradient text-on-primary px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Oluştur
        </button>
      </div>

      {/* Dictionary List */}
      {dictionaries.length === 0 ? (
        <div className="text-center py-8 text-on-surface-variant/60 text-[0.875rem]">
          Henüz sözlük oluşturulmadı.
        </div>
      ) : (
        <div className="space-y-4">
          {dictionaries.map((dict) => (
            <DictionaryCard
              key={dict.id}
              dict={dict}
              expanded={expandedId === dict.id}
              onToggle={() => setExpandedId(expandedId === dict.id ? null : dict.id)}
              onDelete={() => deleteDictionary(dict.id)}
              onAddEntry={(wrong, correct) => addEntry(dict.id, wrong, correct)}
              onRemoveEntry={(index) => removeEntry(dict.id, index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DictionaryCard({
  dict,
  expanded,
  onToggle,
  onDelete,
  onAddEntry,
  onRemoveEntry,
}: {
  dict: Dictionary;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
  onAddEntry: (wrong: string, correct: string) => void;
  onRemoveEntry: (index: number) => void;
}) {
  const [newWrong, setNewWrong] = useState("");
  const [newCorrect, setNewCorrect] = useState("");

  const handleAdd = () => {
    onAddEntry(newWrong, newCorrect);
    setNewWrong("");
    setNewCorrect("");
  };

  return (
    <div className="bg-surface-container-low rounded-xl border border-outline-variant/[0.15] overflow-hidden">
      {/* Header */}
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => e.key === "Enter" && onToggle()}
        className="w-full flex items-center justify-between p-5 hover:bg-surface-variant/30 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary text-[20px]">
            {expanded ? "expand_less" : "expand_more"}
          </span>
          <h4 className="font-bold text-[0.875rem] text-on-surface">{dict.name}</h4>
          <span className="bg-surface-container-high px-2 py-0.5 rounded-full text-[0.6875rem] text-on-surface-variant font-medium">
            {dict.entries.length} kayıt
          </span>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="text-error text-[0.6875rem] font-bold hover:underline"
        >
          Sil
        </button>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="px-5 pb-5 border-t border-outline-variant/[0.15]">
          {/* Existing Entries */}
          {dict.entries.length > 0 && (
            <div className="mt-4 space-y-2 mb-4">
              {dict.entries.map((entry, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 bg-surface-container-lowest rounded-xl px-4 py-2.5"
                >
                  <span className="text-[0.8125rem] text-error/70 line-through flex-1">
                    {entry.wrong}
                  </span>
                  <span className="material-symbols-outlined text-on-surface-variant text-[16px]">
                    arrow_forward
                  </span>
                  <span className="text-[0.8125rem] text-on-surface font-medium flex-1">
                    {entry.correct}
                  </span>
                  <button
                    onClick={() => onRemoveEntry(i)}
                    className="text-on-surface-variant/40 hover:text-error transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add Entry */}
          <div className="flex gap-3 mt-4">
            <input
              type="text"
              value={newWrong}
              onChange={(e) => setNewWrong(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              className="flex-1 bg-surface-container-lowest border-none rounded-xl px-3 py-2.5 text-on-surface text-[0.8125rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
              placeholder="Yanlış (ör: grimsoner)"
            />
            <span className="text-on-surface-variant flex items-center text-[0.875rem]">→</span>
            <input
              type="text"
              value={newCorrect}
              onChange={(e) => setNewCorrect(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              className="flex-1 bg-surface-container-lowest border-none rounded-xl px-3 py-2.5 text-on-surface text-[0.8125rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
              placeholder="Doğru (ör: Crimson Desert)"
            />
            <button
              onClick={handleAdd}
              className="w-8 h-8 rounded-full bg-primary/10 hover:bg-primary/20 text-primary transition-colors shrink-0 flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const DEV_STAGES: DevStage[] = ["Fikir", "Prototip", "Geliştirme", "Beta", "Yayında"];

function ProjectsSection() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [newProjectName, setNewProjectName] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setProjects(loadFromStorage("creatoros_projects", []));
  }, []);

  const save = (updated: Project[]) => {
    setProjects(updated);
    saveToStorage("creatoros_projects", updated);
  };

  const addProject = () => {
    if (!newProjectName.trim()) return;
    const newProject: Project = {
      id: Date.now().toString(),
      name: newProjectName.trim(),
      description: "",
      story: "",
      mechanics: "",
      uniqueMechanics: "",
      devStage: "Fikir",
      createdAt: new Date().toISOString(),
    };
    save([...projects, newProject]);
    setNewProjectName("");
    setExpandedId(newProject.id);
  };

  const deleteProject = (id: string) => {
    save(projects.filter((p) => p.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const updateProject = (id: string, field: keyof Project, value: string) => {
    save(
      projects.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
      <div className="flex items-center gap-3 mb-6">
        <span className="material-symbols-outlined text-primary">folder_special</span>
        <h3 className="text-lg font-bold">Projeler</h3>
      </div>
      <p className="text-[0.6875rem] text-on-surface-variant mb-6">
        VibeCoding ile geliştirdiğiniz oyunları yönetin. Shorts Generator&apos;da proje seçerek kullanabilirsiniz.
      </p>

      {/* Add Project */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          value={newProjectName}
          onChange={(e) => setNewProjectName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addProject()}
          className="flex-1 bg-surface-container-low border-none rounded-xl px-4 py-3 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50"
          placeholder='Proje adı girin (ör: "Pixel Dungeon")'
        />
        <button
          onClick={addProject}
          className="btn-primary-gradient text-on-primary px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Oluştur
        </button>
      </div>

      {/* Project List */}
      {projects.length === 0 ? (
        <div className="text-center py-8 text-on-surface-variant/60 text-[0.875rem]">
          Henüz proje eklenmedi.
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              expanded={expandedId === project.id}
              onToggle={() => setExpandedId(expandedId === project.id ? null : project.id)}
              onDelete={() => deleteProject(project.id)}
              onUpdate={(field, value) => updateProject(project.id, field, value)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  expanded,
  onToggle,
  onDelete,
  onUpdate,
}: {
  project: Project;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
  onUpdate: (field: keyof Project, value: string) => void;
}) {
  const stageColor = (stage: DevStage) => {
    switch (stage) {
      case "Fikir": return "bg-outline-variant/20 text-on-surface-variant";
      case "Prototip": return "bg-tertiary/10 text-tertiary";
      case "Geliştirme": return "bg-primary/10 text-primary";
      case "Beta": return "bg-secondary/10 text-secondary";
      case "Yayında": return "bg-green-500/10 text-green-700";
    }
  };

  return (
    <div className="bg-surface-container-low rounded-xl border border-outline-variant/[0.15] overflow-hidden">
      {/* Header */}
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => e.key === "Enter" && onToggle()}
        className="w-full flex items-center justify-between p-5 hover:bg-surface-variant/30 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary text-[20px]">
            {expanded ? "expand_less" : "expand_more"}
          </span>
          <h4 className="font-bold text-[0.875rem] text-on-surface">{project.name}</h4>
          <span className={`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-bold ${stageColor(project.devStage)}`}>
            {project.devStage}
          </span>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="text-error text-[0.6875rem] font-bold hover:underline"
        >
          Sil
        </button>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="px-5 pb-5 border-t border-outline-variant/[0.15] space-y-4 pt-4">
          {/* Dev Stage */}
          <div>
            <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-2 uppercase tracking-widest">
              Geliştirme Aşaması
            </p>
            <div className="flex flex-wrap gap-2">
              {DEV_STAGES.map((stage) => (
                <button
                  key={stage}
                  onClick={() => onUpdate("devStage", stage)}
                  className={`px-4 py-2 rounded-full text-[0.6875rem] font-bold transition-colors ${
                    project.devStage === stage
                      ? "bg-primary-fixed text-on-primary-fixed-variant"
                      : "bg-surface-container-lowest text-on-surface-variant hover:bg-primary-fixed hover:text-on-primary-fixed-variant"
                  }`}
                >
                  {stage}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-2 uppercase tracking-widest">
              Açıklama
            </p>
            <textarea
              value={project.description}
              onChange={(e) => onUpdate("description", e.target.value)}
              className="w-full bg-surface-container-lowest border-none rounded-xl p-3 text-on-surface text-[0.8125rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50 resize-none"
              placeholder="Projenizi kısaca tanımlayın..."
              rows={2}
            />
          </div>

          {/* Story */}
          <div>
            <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-2 uppercase tracking-widest">
              Oyun Hikayesi
            </p>
            <textarea
              value={project.story}
              onChange={(e) => onUpdate("story", e.target.value)}
              className="w-full bg-surface-container-lowest border-none rounded-xl p-3 text-on-surface text-[0.8125rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50 resize-none"
              placeholder="Kısa bir hikaye özeti (2-3 cümle)..."
              rows={2}
            />
          </div>

          {/* Mechanics */}
          <div>
            <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-2 uppercase tracking-widest">
              Oyun Mekanikleri
            </p>
            <textarea
              value={project.mechanics}
              onChange={(e) => onUpdate("mechanics", e.target.value)}
              className="w-full bg-surface-container-lowest border-none rounded-xl p-3 text-on-surface text-[0.8125rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50 resize-none"
              placeholder="Temel oynanış mekanikleri (ör: merge2, tower defense, roguelike)..."
              rows={2}
            />
          </div>

          {/* Unique Mechanics */}
          <div>
            <p className="text-[0.6875rem] font-bold text-on-surface-variant mb-2 uppercase tracking-widest">
              Benzersiz Mekanikler
            </p>
            <textarea
              value={project.uniqueMechanics}
              onChange={(e) => onUpdate("uniqueMechanics", e.target.value)}
              className="w-full bg-surface-container-lowest border-none rounded-xl p-3 text-on-surface text-[0.8125rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50 resize-none"
              placeholder="Projenizi farklı kılan özellikler (ör: 'farklı bir birleştirme mantığı')..."
              rows={2}
            />
          </div>
        </div>
      )}
    </div>
  );
}

const DEFAULT_THUMBNAIL_NOTE =
  "Thumbnail'da kullanacağımız karakter, eklenen image üzerindeki T-pose karakter olacak. Karakterin pozunu bu thumbnail fikrine uygun şekilde düzenle, kılıcını kompozisyona uygun bir yere yerleştir. Minecraft art tarzında olsun.";

function ThumbnailDefaultSection() {
  const [note, setNote] = useState<string>(DEFAULT_THUMBNAIL_NOTE);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    const stored = loadFromStorage<string | null>("creatoros_thumbnail_default_note", null);
    if (stored !== null) setNote(stored);
  }, []);

  const save = (value: string) => {
    setNote(value);
    saveToStorage("creatoros_thumbnail_default_note", value);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1500);
  };

  const restoreDefault = () => save(DEFAULT_THUMBNAIL_NOTE);

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15]">
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary">imagesmode</span>
          <h3 className="text-lg font-bold">Thumbnail Varsayılan Notu</h3>
        </div>
        <div className="flex items-center gap-2">
          {savedFlash && (
            <span className="text-[0.6875rem] text-primary font-bold flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">check</span>
              Kaydedildi
            </span>
          )}
          <button
            onClick={restoreDefault}
            className="text-[0.6875rem] font-bold text-on-surface-variant hover:text-primary transition-colors"
          >
            Varsayılana dön
          </button>
        </div>
      </div>
      <p className="text-[0.6875rem] text-on-surface-variant mb-4">
        Video Analizi &gt; Küçük Resim Fikirleri&apos;nde &quot;Formatlı Kopyala&quot; butonuna basınca bu not otomatik eklenir. Karakterin (ör: T-pose image üzerindeki karakter) thumbnail&apos;da nasıl kullanılacağını tek seferde yazın.
      </p>
      <textarea
        value={note}
        onChange={(e) => save(e.target.value)}
        className="w-full bg-surface-container-low border-none rounded-xl p-4 text-on-surface text-[0.875rem] focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-on-surface-variant/50 resize-none leading-relaxed"
        placeholder="Ör: Karakter, image üzerindeki T-pose karakter olacak. Pozunu fikre uygun değiştir..."
        rows={4}
      />
    </div>
  );
}

function APISettingsSection() {
  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/[0.15] opacity-60">
      <div className="flex items-center gap-3 mb-6">
        <span className="material-symbols-outlined text-primary">key</span>
        <h3 className="text-lg font-bold">API Ayarları</h3>
        <span className="bg-surface-container-high px-3 py-1 rounded-full text-[0.6875rem] font-bold text-on-surface-variant">
          Yakında
        </span>
      </div>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="text-[0.875rem] font-medium text-on-surface w-40 shrink-0">
            YouTube Data API Key
          </span>
          <input
            type="text"
            disabled
            className="flex-1 bg-surface-container-low border-none rounded-xl px-4 py-3 text-on-surface text-[0.875rem] outline-none cursor-not-allowed"
            placeholder="Yakında aktif olacak..."
          />
        </div>
      </div>
    </div>
  );
}
