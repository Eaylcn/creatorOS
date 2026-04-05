---
name: Proje mevcut durum (2026-04-04)
description: Tamamlanan ve sıradaki hedeflerin özeti — hangi sayfalar backend'e bağlı, hangileri mock
type: project
---

**Tamamlanan backend entegrasyonları:**
- Video Analizi (Mod A) — Claude API + forced tool call, gerçek data
- Shorts Analiz Modu (Mod B) — Claude API + forced tool call
- Shorts Generator — Claude API + forced tool call + web search (agentic loop)
- Trend Radar — Claude API + web search (her zaman aktif, agentic loop, max 5 arama)

**Yeni eklenen sistemler:**
- Trend Radar sayfası (`/trend-radar`) — gaming trend taraması, platform/niş/tür filtreleme
- Projeler sistemi (Ayarlar → localStorage) — VibeCoding Shorts ile entegre
- Web search toggle — Shorts Generator'da her mod için (Gaming + VibeCoding)
- Geçmiş alt tabları — Shorts Generator: Videodan/Serbest/VibeCoding + Trend Radar tab

**Hâlâ mock olan sayfalar:**
- Rakip Analizi — placeholder

**Sıradaki hedefler:**
1. İçerik Takvimi (haftalık/aylık plan + AI öneri)
2. Rakip Analizi (YouTube Data API)
3. Supabase geçişi

**Why:** Trend Radar eklendi — viral içerik üretmek için "ne hakkında çekmeliyim?" sorusuna cevap veriyor.

**How to apply:** Yeni backend entegrasyonlarında `/api/analyze-video/route.ts` pattern'ını referans al. Web search gereken yerlerde `/api/scan-trends/route.ts` veya `/api/generate-shorts/route.ts` agentic loop pattern'ını kullan.
