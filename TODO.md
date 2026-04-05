# CreatorOS — TODO

## Tamamlanan Ozellikler

- [x] Next.js + Tailwind CSS proje kurulumu (src/app yapisi)
- [x] Design System entegrasyonu (DESIGN.md'ye sadik renk/tipografi/spacing)
- [x] Root layout + Inter font + Material Symbols
- [x] Collapsible Sidebar (72px ↔ 256px, menu ikonu, smooth transition)
- [x] Sidebar: Ayarlar altta ayri bolumde (border-top ile ayrilmis)
- [x] TopNavBar: glassmorphism, sadece profil avatari (ayarlar butonu kaldirildi)
- [x] AppShell + SidebarContext (sidebar state paylasimi)
- [x] Video Analizi sayfasi — Video modu input (SBV, oyun adi text, bolum, sozluk secimi, notlar)
- [x] Video Analizi sayfasi — Video modu mock sonuclar → gercek Claude API entegrasyonu
- [x] Video Analizi sayfasi — Shorts analiz modu input (baslik, aciklama, transkript, oyun, sozluk, notlar)
- [x] Video Analizi sayfasi — Shorts analiz modu mock sonuclar (skor karti, hook analizi, icerik akisi, CTA, baslik/aciklama optimizasyonu, seri potansiyeli, iyilestirmeler)
- [x] Video/Shorts mod toggle
- [x] Shorts Generator sayfasi — Gaming Shorts + VibeCoding Shorts alt modlari (UI only)
- [x] Rakip Analizi sayfasi — placeholder ("Yakinda")
- [x] Ayarlar sayfasi — Sosyal Medya Linkleri (localStorage)
- [x] Ayarlar sayfasi — Bagimsiz Sozluk sistemi (olustur/sil, yanlis→dogru ciftleri, accordion, localStorage)
- [x] Ayarlar sayfasi — Projeler (placeholder)
- [x] Ayarlar sayfasi — API Ayarlari (placeholder)
- [x] DictionaryPicker component (multi-select, Video + Shorts inputlarda kullaniliyor)
- [x] Her sonuc kartinda tek tikla kopyalama
- [x] Routing: / → /video-analizi redirect
- [x] Video Analizi backend entegrasyonu (Claude API, forced tool call, structured output)
- [x] Sozluk entegrasyonu (secilen sozlukler system prompt'a ekleniyor)
- [x] Sosyal medya linkleri entegrasyonu (localStorage → aciklama)
- [x] SBV timestamp parsing (chapters icin zaman damgalari)
- [x] State lifting (VideoModeInput → page.tsx controlled component)
- [x] Error handling (API hatalari UI'da gosteriliyor)
- [x] Analiz gecmisi (localStorage, Supabase-ready yapi) — kaydet/yukle/sil
- [x] YouTube URL'den otomatik altyazi cekme (Video + Shorts, @playzone/youtube-transcript — auto-generated destegi)
- [x] URL ile cek + elle yapistir (fallback) — her iki modda da
- [x] Seri Potansiyeli — 12 col yatay grid (dar alan sorunu cozuldu)
- [x] Analiz sonrasi input collapse + sonuclara auto-scroll
- [x] Analiz Gecmisi → TopNavBar notification-style dropdown (HistoryContext)
- [x] HistoryContext: sayfa ve TopNavBar arasinda paylasimli gecmis yonetimi
- [x] Gecmis dropdown: tab yapisi (Tumu / Video / Shorts Analiz / Shorts Generator)
- [x] Gecmis dropdown: relative time (1sn once, 3dk once vb.)
- [x] Gecmis dropdown: okunmamis nokta (hover edince kayboluyor) + ikon ustu sayac
- [x] Gecmis dropdown: tab basina okunmamis sayaci
- [x] Shorts Generator sonuclari gecmise kaydediliyor
- [x] Serbest fikir modunda sozluk kaldırıldı (transkript yoksa gereksiz)
- [x] "Analiz Gecmisi" → "Gecmis" isim degisikligi

---

## Tamamlanan: Shorts Analiz Modu Backend Entegrasyonu

- [x] `/api/analyze-shorts` Route Handler (forced tool call pattern)
- [x] Shorts analiz tool schema'si (skor karti, hook analizi, icerik akisi, CTA, baslik/aciklama, seri potansiyeli, iyilestirmeler)
- [x] System prompt (creatorOS-Plan.md Mod B ciktisina sadik)
- [x] ShortsModeInput state lifting (controlled component)
- [x] ShortsModeResults dynamic data ile besleme (mock → reel)
- [x] Shorts analiz sonuclari history'ye kaydediliyor
- [x] Types: ShortsAnalysisRequest, ShortsAnalysisResponse + alt tipler
- [x] analysis-history shorts result destegi

---

## Tamamlanan: Shorts Generator Backend Entegrasyonu

- [x] `ShortsGeneratorRequest`, `ShortsGeneratorResponse`, `ShortsIdea`, `ShortsScenarioStep` type'lari
- [x] `/api/generate-shorts` Route Handler (forced tool call pattern)
- [x] Gaming Shorts: 2 input modu (videodan fikir cikar / serbest fikir) — controlled component
- [x] VibeCoding Shorts: proje adi + aciklama + tur secimi — controlled component
- [x] AI ciktisi: 3 adet Shorts fikri (baslik, aciklama, hashtag, hook, CTA, detayli senaryo)
- [x] Sonuc componentleri: ShortsIdeaCard (kopyalama, collapsible senaryo)
- [x] DictionaryPicker entegrasyonu (sadece videodan fikir cikar modunda)
- [x] Input collapse + auto-scroll + "Yeni Uretim" butonu
- [x] Loading/error state
- [x] TypeScript temiz build

---

## Tamamlanan: Shorts Generator Web Search + Prompt Güçlendirmesi

- [x] Web Search toggle UI (Gaming + VibeCoding input'larina ekle)
- [x] API route'a `web_search_20250305` server tool entegrasyonu (`max_uses: 3`, toggle'a bagli)
- [x] Gaming serbest fikir modu prompt guclendirmesi (trend hashtag, rakip baslik, viral hook pattern arastirmasi)
- [x] Gaming videodan fikir cikar modu prompt guclendirmesi (web search yonergeleri)
- [x] VibeCoding modu prompt guclendirmesi (web search yonergeleri)
- [x] Gecmis dropdown: Shorts Generator tabinin icinde alt tablar (Gaming Videodan / Gaming Serbest / VibeCoding)
- [x] AnalysisRecord'a `subMode` field ekle ("gaming-video" / "gaming-free" / "vibecoding") — gecmis filtrelemesi icin

---

## Tamamlanan: Shorts Generator Kalite Iyilestirmesi + Projeler Sistemi

- [x] Bugünün tarihi system prompt'a ekleniyor (web search güncelliği için)
- [x] Web search: tool_choice "any" — AI önce araştırır sonra sonuç verir (agentic loop)
- [x] Doğruluk yönergeleri — uydurma bilgi verme, doğrulayamadığını paylaşma
- [x] İçerik detayı — minimum 6-8 senaryo adımı, kelimesi kelimesine script, effect alanı
- [x] Senaryo adımlarına "effect" alanı (zoom, speed ramp, glitch vb.)
- [x] Sonuç kartlarında effect gösterimi
- [x] Projeler sistemi (Ayarlar): proje CRUD, accordion card, localStorage
- [x] Proje profili: ad, açıklama, hikaye, mekanikler, benzersiz mekanikler, geliştirme aşaması
- [x] Geliştirme aşaması chip select (Fikir/Prototip/Geliştirme/Beta/Yayında)
- [x] VibeCoding + Projeler entegrasyonu: dropdown ile seç, alanlar otomatik dolsun
- [x] Proje bilgileri AI prompt'una yansıyor (hikaye, mekanikler, benzersiz mekanikler, aşama)

---

## Tamamlanan: Shorts Generator — Videodan Fikir Çıkar URL Entegrasyonu

- [x] fetch-transcript API genişletildi: video başlık + açıklama (YouTube meta tag + ytInitialData parse)
- [x] GamingShortsInput: URL input + otomatik başlık/açıklama gösterimi (düzenlenebilir)
- [x] Video başlık/açıklama bilgisi generate-shorts API prompt'una eklendi
- [x] ShortsGeneratorRequest type'ına videoTitle + videoDescription eklendi
- [x] TypeScript temiz build

---

## Tamamlanan: Trend Radar

- [x] `/trend-radar` sayfası — gaming trendlerini AI + web search ile tarama
- [x] `/api/scan-trends` Route Handler (web search her zaman aktif, agentic loop)
- [x] TrendRadarInput: platform seçimi, niş/oyun adı, içerik türü chip select
- [x] TrendRadarResults: trend kartları (seviye badge, ömür, platform), içerik fikirleri, acil fırsatlar, haftalık özet, yükselen/düşen oyunlar
- [x] Input collapse + auto-scroll pattern
- [x] Geçmiş entegrasyonu (analysis-history + HistoryContext + TopNavBar tab)
- [x] Sidebar'a Trend Radar eklendi
- [x] TypeScript temiz build

---

## Tamamlanan: Trend Radar UX İyileştirmesi

- [x] TrendScanLoader: radar animasyonlu, adım adım ilerleme gösteren loading ekranı
- [x] "Shorts Generator'da Detaylandır" butonu — trend fikrinden tek tıkla Shorts Generator'a aktarım
- [x] Shorts Generator pre-fill entegrasyonu (oyun adı + fikir + hook otomatik dolduruluyor, web search açık)

---

## Tamamlanan: İçerik Takvimi (`/icerik-takvimi`)

- [x] Tipler tanımla: `ContentCalendarItem`, `WeeklyPlanRequest/Response` (`types.ts`)
- [x] localStorage CRUD: `content-calendar.ts` (`creatoros_content_calendar`)
- [x] Haftalık takvim görünümü: 7 günlük grid (`WeeklyCalendar.tsx`)
- [x] Aylık takvim görünümü: genel bakış (`MonthlyCalendar.tsx`)
- [x] İçerik kartı: başlık, tür (Video/Shorts/Livestream), oyun, durum (Fikir/Hazırlanıyor/Çekildi/Yayında), not (`ContentCard.tsx`)
- [x] Manuel içerik ekleme/düzenleme/silme (modal)
- [x] AI haftalık plan önerisi: haftalık hedef, odak oyunlar, tercih edilen türler → AI plan (`/api/plan-week`)
- [x] Trend Radar verisinden beslenen AI önerileri
- [x] Üretim ritmi takibi: hedef vs gerçekleşen
- [x] Haftalık/aylık toggle
- [x] Sidebar'a ekle
- [x] creatorOS-Plan.md güncelle

---

## Sonraki Hedefler (Siralama)

1. ~~Shorts Analiz Modu backend entegrasyonu~~ ✅
2. ~~Shorts Generator backend entegrasyonu~~ ✅
3. ~~Shorts Generator Web Search + Prompt Guclendirmesi~~ ✅
4. ~~Shorts Generator Kalite Iyilestirmesi + Projeler Sistemi~~ ✅
5. ~~Ayarlar: localStorage persistence tamamla~~ ✅
6. ~~Analiz Panosu (Dashboard)~~ ✅
7. ~~Trend Radar: AI + web search ile gaming trend taraması~~ ✅
8. ~~Trend Radar UX: loading animasyonu + Shorts Generator aktarım~~ ✅
9. İçerik Takvimi: haftalık/aylık planlama + AI öneri sistemi
10. Rakip Analizi: YouTube Data API entegrasyonu
11. Supabase entegrasyonu (localStorage → Supabase gecisi)
