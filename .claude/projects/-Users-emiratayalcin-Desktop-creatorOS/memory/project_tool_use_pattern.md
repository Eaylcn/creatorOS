---
name: API route handler pattern
description: Video analizi API'sinde forced tool call pattern'ı kullanılıyor — yeni API route'larda aynı pattern uygulanmalı
type: project
---

`/api/analyze-video/route.ts` referans implementasyon olarak kullanılabilir. Pattern:
- Anthropic SDK `tool_choice: { type: "tool", name: "..." }` ile forced tool call
- Tool schema'da çıktı yapısı tanımlı — system prompt'ta JSON şeması tekrarlanmaz
- `toolBlock.input` doğrudan typed object olarak kullanılır, JSON.parse gerekmez

**Why:** Serbest metin JSON parse hatalarına ve token israfına yol açıyordu. Forced tool call %100 structured output garantisi verir.

**How to apply:** Shorts analiz ve Shorts generator backend'lerinde de aynı pattern kullanılacak. Her yeni Claude API çağrısı için bir tool schema tanımla.
