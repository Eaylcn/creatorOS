---
name: AI Yanıt Defensive Check
description: Claude API forced tool call yanıtlarında nested alanlar undefined gelebilir, her zaman fallback değerler kullan
type: feedback
---

AI response'unda nested objeler (ör: `improvements.strengths`) undefined gelebiliyor — forced tool call schema'ya rağmen Claude bazen alanları atlıyor.

**Why:** Shorts analiz sonuçlarında `improvements.strengths` undefined geldi, `.map()` çağrısı patladı, hem API maliyeti hem sonuç kayboldu.

**How to apply:** AI'dan gelen structured response'larda her nested alan için `?? []` veya `?? {}` fallback kullan. Özellikle array'lere `.map()` çağırmadan önce `data.field?.subfield ?? []` pattern'i uygula.
