---
name: UX Pattern Tercihleri
description: Analiz sonrası input collapse, sonuçlara scroll, geçmiş TopNavBar dropdown, dar kartları yatay yap
type: feedback
---

1. **Analiz sonrası input collapse:** Sonuç geldiğinde input alanı otomatik kapansın, "Yeni Analiz" butonu ile tekrar açılsın. Sonuçlara auto-scroll yapılsın.

2. **Dar kalan kartlar yatay olmalı:** Seri Potansiyeli gibi bölümler 5-col'da sıkışıyordu — bu tür kartları full-width (12 col) yap ve içeriği yatay grid ile diz.

3. **Analiz Geçmişi → TopNavBar dropdown:** Sayfa altında yer kaplamak yerine, sağ üstte notification-style ikon + dropdown ile göster.

**Why:** Kullanıcı analiz sonuçlarını görmek istiyor, input alanı ve geçmiş listesi gereksiz yer kaplıyor. Sonuçlara odaklanmayı kolaylaştırmak önemli.

**How to apply:** Sonuç panelleri tasarlarken "kullanıcı şu an neye bakıyor?" sorusunu sor. Aktif olmayan bölümleri collapse/hide et. Yardımcı bilgileri (geçmiş, ayarlar) ana akıştan uzaklaştır.
