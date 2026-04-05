---
name: Mimari kararlar ve gelecek planı
description: Supabase geçişi planı, localStorage geçici çözüm olarak kullanılıyor
type: project
---

localStorage şu an geçici veri katmanı olarak kullanılıyor (sözlükler, sosyal linkler, analiz geçmişi). İleride Supabase'e geçiş planlanıyor.

**Why:** Hızlı prototipleme için localStorage yeterli, ama kalıcı çözüm olarak Supabase hedefleniyor.

**How to apply:** Veri erişim kodunu doğrudan component'lere yazmak yerine, ileride Supabase'e geçişi kolaylaştıracak şekilde soyutla. `creatoros_` prefix kuralına uy. Yeni veri yapıları eklerken Supabase table yapısına uygun ID/timestamp alanları kullan.
