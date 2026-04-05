---
name: API maliyeti hassasiyeti
description: API token harcaması konusunda hassas — hata durumlarında boşa giden token'ları önemsiyor
type: feedback
---

API çağrılarında token israfını minimize et.

**Why:** JSON parse hatası yaşandığında token harcanmış ama sonuç kullanılamaz hale geliyor. Bu durumu önemsiz görmemek lazım.

**How to apply:** Claude API çağrılarında serbest metin JSON yerine her zaman `tool_choice: { type: "tool" }` (forced tool call) kullan — structured output garantisi verir, parse hatası riski sıfır. System prompt'ta JSON şeması tekrarlamak yerine tool schema'ya bırak (input token tasarrufu).
