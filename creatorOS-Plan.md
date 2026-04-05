# creatorOS — Gelistirme Plani

**Sidebar ozellikleri:**
- Collapsible: Toggle butonu ile daraltilip genisletilebilir (72px icon-only ↔ 256px full)
- Daraltildiginda sadece ikonlar gorunur, genisletildiginde ikon + yazi
- Daraltildiginda toggle butonu ortali, logo gizlenir
- Aktif sayfa vurgulanir (violet accent)
- Ust kisimda logo + uygulama adi
- Ana navigasyon: Video Analizi, Shorts Generator, Rakip Analizi
- Ayarlar linki altta ayri bir bolumde (border-top ile ayrilmis)
- Alt kisimda "Claude AI ile desteklenmektedir" notu (daraltildiginda gizlenir)

**TopNavBar:**
- Profil avatari
- Ayarlar butonu YOK (sidebar'da zaten var)

**Routing:**
- `/video-analizi` — Video Analizi sayfasi (varsayilan sayfa)
- `/shorts` — Shorts Generator sayfasi
- `/rakip-analizi` — Rakip Analizi sayfasi (placeholder)
- `/ayarlar` — Ayarlar sayfasi

---

## SAYFA 1: Video Analizi (`/video-analizi`)

### Mod Toggler (Sayfa icinde)
Sayfanin ust kisminda iki sekme:
- **Video** — Uzun video icin tam paket
- **Reels/Shorts** — Mevcut bir Shorts'u uctan uca analiz etme

---

### Mod A: Video Modu

**Giris Alani:**
- SBV altyazi icerigini yapistirma textarea'si
- Karakter sayaci
- Oyun adi (serbest text input — dropdown degil)
- Bolum numarasi girisi
- Sozluk secimi (dropdown — Ayarlar'dan olusturulan sozlukler, multi-select)
- Ek notlar textarea'si
- "Analiz Et" butonu (loading state ile)

**AI Ciktisi (Claude Sonnet 4.6):**
Altyazi icerigi analiz edilir ve su paket uretilir:

1. **Basliklar (3-4 adet, secilebilir)**
   - Algoritmayi kiran, tiklanma orani yuksek basliklar
   - Her biri farkli ton (merak, heyecan, sok, komedi)
   - 60-80 karakter arasi
   - Oyun adi ve bolum numarasi dahil
   - Secilen baslik tek tikla kopyalanabilir

2. **Aciklamalar (2 adet, secilebilir)**
   - 2500-4000 karakter arasi, SEO odakli
   - 6 bolumden olusur:
     - **Hook**: Ilk 2 satir, arama sonuclarinda gorunen kisim
     - **Video Ozeti**: Detayli, anahtar kelime yogun 2-3 paragraf
     - **Nis Bilgi**: "Biliyor muydunuz?" formati, oyuna ozel gercek bilgi
     - **Bolumler (Chapters)**: `00:00 Giris` formatinda, zaman damgalarindan uretilir
     - **Sosyal Medya Linkleri**: Ayarlar'dan otomatik eklenir
     - **Hashtagler**: 5-8 adet, oyun + tur + platform + genel gaming
   - Biri profesyonel/SEO agirlikli, digeri samimi/topluluk odakli
   - Secilen aciklama tek tikla kopyalanabilir

3. **Etiketler (15-25 adet)**
   - Turkce + Ingilizce karisik
   - Oyun adi, tur, karakter isimleri, mekanikler, platform
   - Toplu kopyalama butonu

4. **Kucuk Resim Fikirleri (3 adet, sekme bazli)**
   Her konsept icin:
   - **Konsept Adi**: Kisa baslik (orn: "Sok Ani")
   - **Gorsel Tarif**: Herkesin anlayacagi detayli aciklama
   - **Text Overlay**: Thumbnail uzerine yazilacak metin (max 4-5 kelime)
   - **Renk Paleti**: Kullanilacak renkler ve nedeni
   - **AI Prompt**: Midjourney/DALL-E icin detayli Ingilizce prompt
   - Her alan icin ayri kopyalama butonu

**Sozluk Entegrasyonu:**
- Secilen sozlukler AI'ya context olarak gonderilir
- AI, SBV'deki yanlis kelimeleri sozluge gore duzeltir (orn: "grimsoner" → "Crimson Desert")
- Aktif sozlukler badge olarak gosterilir

**Analiz Gecmisi:**
- Her basarili analiz otomatik olarak kaydedilir (localStorage, ileride Supabase)
- Sonuc panelinin altinda gecmis listesi gosterilir
- Her kayit: oyun adi, bolum, ilk baslik preview, tarih
- Gecmis analizler tek tikla geri yuklenebilir
- Silme islemi cift tikla onay gerektirir
- Veri yapisi: `{ id, createdAt, gameName, episode, mode, result }`

---

### Mod B: Shorts/Reels Analiz Modu

Bu mod mevcut bir Shorts'u analiz eder. Amac: yayinlanmis veya yayinlanacak bir Shorts'un
kalitesini uctan uca degerlendirmek ve iyilestirme onerileri sunmak.

**Giris Alani:**
- Shorts basligi (text input)
- Shorts aciklamasi (textarea)
- Shorts transkripti / SBV (textarea)
- Oyun adi (serbest text input)
- Sozluk secimi (dropdown — Ayarlar'dan, multi-select)
- Ek notlar (opsiyonel textarea)
- "Shorts'u Analiz Et" butonu

**AI Ciktisi (Claude Sonnet 4.6):**

1. **Genel Skor Karti**
   - 10 uzerinden genel puan
   - Hook gucu, icerik akisi, CTA etkinligi, SEO skoru gibi alt puanlar
   - Renk kodlu (yesil/sari/kirmizi)

2. **Hook Analizi**
   - Mevcut hook cumlesinin degerlendirmesi
   - "Tutar mi?" verdikti (Guclu / Orta / Zayif)
   - 3 alternatif hook onerisi (farkli yaklasimlar: soru, sok, iddia)
   - Her hook icin neden daha iyi oldugunu aciklama

3. **Icerik Akisi Analizi**
   - Saniye saniye icerik haritasi
   - "Izleyici nerede kaybolur?" tahmini
   - Retention egrisi tahmini (basi, ortasi, sonu)
   - Nerelerde tempo dusuyor / yukseliyor

4. **CTA Degerlendirmesi**
   - Mevcut CTA varsa analizi
   - 3 alternatif CTA onerisi
   - En uygun CTA zamanlama onerisi

5. **Baslik & Aciklama Optimizasyonu**
   - Mevcut basligin analizi (karakter sayisi, SEO, merak uyandirma)
   - 3 alternatif baslik onerisi
   - Mevcut aciklamanin analizi
   - Optimize edilmis aciklama onerisi (hashtag'ler dahil)

6. **Seri Potansiyeli**
   - Bu Shorts'tan cikartilabilecek seri fikirleri (3-5 adet)
   - Her seri fikri icin kisa aciklama + potansiyel baslik

7. **Ilham ve Iyilestirme**
   - Bu Shorts'un en guclu yanlari
   - Gelistirilmesi gereken alanlar (somut, uygulanabilir oneriler)
   - "Bir dahakine su farkli olarak dene..." tavsiyeleri

---

## SAYFA 2: Shorts Generator (`/shorts`)

Sifirdan Shorts fikri uretme ve senaryo olusturma sayfasi.

### Alt Modlar (Sayfa icinde tab ile secim)
- **Gaming Shorts** — Oyun icerigi icin
- **VibeCoding Shorts** — Kendi gelistirdigin oyunlar icin

---

### Mod A: Gaming Shorts

Iki farkli giris secenegi (toggle ile):

**Secenek 1: Mevcut Videodan Fikir Cikar**
- SBV altyazi textarea'si (opsiyonel)
- AI, videodaki en viral 3 ani tespit eder
- Her an icin zaman damgasi + neden viral oldugu

**Secenek 2: Serbest Fikir**
- Oyun adi (serbest text input)
- Serbest metin alani: "Ne tur bir Shorts istiyorsun?"
- Tur secimi: Komik An / Sok An / Bilgi / Rehber / Nadir Item / Karsilastirma

**Ortak AI Ciktisi (3 adet Shorts fikri, her biri icin):**

1. **Baslik** — Shorts optimize, emoji, merak uyandiran, 40-60 karakter
2. **Aciklama** — Kisa SEO aciklama + hashtag'ler, 300-500 karakter
3. **Hashtag Paketi** — 10-15 adet, Shorts trend hashtag'leri
4. **Hook Cumlesi** — Ilk 1 saniye icin scroll durduran cumle
5. **CTA Onerisi** — Etkilesim artirici kapani cumlesi
6. **Detayli Senaryo (An An, Saniye Saniye)** — DaVinci Resolve'da birebir uygulanabilir

---

### Mod B: VibeCoding Shorts

**Giris Alani:**
- Proje secimi (dropdown — Ayarlar'daki Projeler listesinden)
- Ek aciklama textarea'si
- Shorts turu secimi: Etkilesim/Anket, Mekanik Tanitim, Devlog, Viral Deney

**AI Ciktisi:** Ayni Gaming Shorts formati + Etkilesim Stratejisi + Seri Potansiyeli

---

## SAYFA 3: Trend Radar (`/trend-radar`)

Gaming dünyasındaki anlık trendleri, viral konuları ve fırsatları AI + web search ile keşfet.

### Giriş Alanı
- **Platform seçimi** (chip select): YouTube, TikTok, Twitch, Hepsi
- **Niş / Oyun adı** (opsiyonel text input): Boş bırakırsa genel gaming
- **İçerik türü** (chip select): Shorts, Video, Hepsi
- **"Trendleri Tara"** butonu (web search her zaman aktif)

### AI Çıktısı (Claude + Web Search)

1. **Trend Haritası** (3-5 trend konu)
   - Trend başlığı + neden trend
   - Trend seviyesi: Patlıyor / Yükseliyor / Erken Fırsat
   - Tahmini ömür: kısa (1-2 gün), orta (1 hafta), uzun (süregelen)
   - Platform bazlı dağılım

2. **Her Trend İçin İçerik Fikirleri** (2-3 fikir/trend)
   - Başlık önerisi, hook cümlesi, neden viral olur, içerik türü

3. **Kaçırılmaması Gerekenler** — acil fırsatlar + zamanlama

4. **Haftalık Trend Özeti** — yükselen oyunlar, düşen ilgi alanları

---

## SAYFA 4: İçerik Takvimi (`/icerik-takvimi`)

Haftalık ve aylık içerik planlama + AI destekli plan önerisi.

### Görünüm Modları
- **Haftalık**: 7 günlük grid, her güne içerik ekleme/düzenleme/silme
- **Aylık**: Takvim grid, tarih tıklanınca haftalık görünüme geçiş

### İçerik Kartı
- Başlık, tür (Video/Shorts/Livestream), oyun adı, durum (Fikir/Hazırlanıyor/Çekildi/Yayında), notlar
- Compact mod (haftalık grid) + detaylı mod (aylık detay paneli)

### Üretim Ritmi Takibi
- Haftalık: planlanan vs yayında sayısı + tamamlanma yüzdesi

### AI Haftalık Plan (`/api/plan-week`)
- Forced tool call pattern (diğer API'lerle aynı)
- Girişler: haftalık hedef, odak oyunlar, tercih edilen içerik türleri, mevcut takvim
- Opsiyonel: Trend Radar verisinden beslenen öneriler
- Çıktı: 5-7 günlere dağıtılmış içerik önerisi, haftalık strateji, ritim ipucu
- Her öneri tek tıkla takvime eklenebilir

### Routing
- `/icerik-takvimi` — İçerik Takvimi sayfası

---

## SAYFA 5: Rakip Analizi (`/rakip-analizi`)

> **TODO: Placeholder. Ileride YouTube Data API entegrasyonu ile aktif hale gelecek.**

---

## SAYFA 6: Ayarlar (`/ayarlar`)

### Bolum 1: Sosyal Medya Linkleri
- YouTube, X, Instagram, Discord, Twitch, Kick, TikTok
- Her aciklamaya otomatik eklenir
- localStorage'a kaydedilir

### Bolum 2: Sozlukler (Yeni Yapi)
Genel amacli duzeltme sozlukleri. Oyuna bagli degil, bagimsiz sozlukler.
- Istenen sayida sozluk olusturulabilir (orn: "Crimson Desert Sozlugu", "Genel Gaming Terimleri")
- Her sozluk bir isim + yanlis → dogru duzeltme ciftleri listesi icerir
- Sozluk ekle / duzenle / sil
- Video Analizi ve Shorts Analizi sayfalarinda "Sozluk Sec" dropdown ile secilir (multi-select)
- Secilen sozlukler AI'ya context olarak gonderilir
- localStorage'a kaydedilir

### Bolum 3: Projeler
VibeCoding ile gelistirilen oyunlarin yonetimi:
- Proje adi, oyun turu, mekanik aciklamasi, ozel ozellikler
- Shorts Generator VibeCoding modunda dropdown olarak listelenir

### Bolum 4: API Ayarlari (Gelecek)
- YouTube Data API key girisi (Rakip Analizi icin)
- Placeholder olarak gorunur, aktif degil
