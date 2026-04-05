# CreatorOS — Claude Code Talimatlari

@AGENTS.md

## Proje Hakkinda
CreatorOS, YouTube icerik ureticileri icin AI destekli analiz ve optimizasyon araci.
Next.js (App Router, src/app yapisi) + Tailwind CSS v4 (CSS-based config) + TypeScript.

## Temel Kurallar

### Design System
- **DESIGN.md'ye sadik kal.** Renkleri, tipografiyi, spacing kurallarini, "No-Line Rule"u, surface hierarchy'yi birebir uygula.
- Border yok — sadece surface color shift. Gerekirse ghost border: `outline-variant` %15 opacity.
- Kartlar: `surface-container-lowest`, radius `xl` (0.75rem).
- CTA butonlari: gradient (primary → primary-container, 135°).
- Input alanlari: `surface-container-low`, border yok, focus'ta `primary` %20 ghost border.
- Typography: Inter font. body-md (0.875rem), label-sm (0.6875rem) uppercase tracking.

### Plan Dokumani
- **creatorOS-Plan.md'ye sadik kal.** AI ciktisi yapisi, input alanlari, sayfa yapisi bu planda tanimli.
- Yeni ozellik eklerken plani da guncelle.

### TODO Takibi
- **TODO.md'yi aktif tut.** Her tamamlanan ozelligin yanina [x] koy, yeni gorevleri ekle.
- Chat temizlendikten sonra TODO.md'den devam et.

### MEMORY.md — ZORUNLU
- **Her konusmaya baslarken MEMORY.md'yi oku.** Kullanicidan alinan geri bildirimler, duzeltmeler ve tercihler burada kayitli.
- Yeni bir sey ogrendiginde (kullanici tercihi, UI duzeltmesi, mimari karar) MEMORY.md'ye ekle.
- **Ozellikle feedback kayitlarina dikkat et** — kullanicinin duzeltme ve tercihlerini TEKRARLAMA, ilk seferde dogru uygula.
- **Rapor stili**: Her ozellik sonrasi sade, herkesin anlayacagi dilde rapor ver. Teknik dosya isimlerini siralamayin; "ne degisti, ne kazandik" formatinda anlat.
- Memory kayitlarini okumadan ozellik gelistirme, rapor yazma veya UI karari verme.

### Teknik Kurallar
- Tailwind v4: `@theme inline` blogu `globals.css` icinde, `tailwind.config.ts` YOK.
- Component bazli yapi: `src/components/` altinda, sayfa bazli alt klasorler (`video-analizi/`).
- localStorage: `creatoros_` prefix ile (`creatoros_dictionaries`, `creatoros_social_links`, `creatoros_analysis_history`).
- "use client" directive: state/effect kullanan componentlerde zorunlu.
- Turkce UI metinleri, Ingilizce kod/degisken isimleri.

### API & Backend Kurallari
- Anthropic SDK: `@anthropic-ai/sdk` — `.env.local` icinde `ANTHROPIC_API_KEY`.
- Claude API cagrilarinda **forced tool call** kullan (`tool_choice: { type: "tool" }`). Serbest metin JSON isteme.
- Referans implementasyon: `src/app/api/analyze-video/route.ts`.
- Veri katmani: `src/lib/analysis-history.ts` — localStorage simdilik, ileride Supabase'e gecirilecek.
- Yeni API route eklerken ayni pattern: tool schema → forced call → `toolBlock.input` as type.

### Kullanici Tercihleri
- MEMORY.md'deki feedback kayitlarina bak — kullanicinin duzeltme ve tercihlerini tekrarlama.
- AI response'larinda nested alanlar undefined gelebilir — her zaman `?? []` / `?? {}` fallback kullan.
- Rapor yazarken kullanici deneyimi odakli anlat, teknik jargon minimum.
