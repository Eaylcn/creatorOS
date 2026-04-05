import Anthropic from "@anthropic-ai/sdk";
import type { Tool, WebSearchTool20250305, MessageParam, ToolResultBlockParam } from "@anthropic-ai/sdk/resources/messages";
import type { TrendRadarRequest, TrendRadarResponse } from "@/lib/types";

const anthropic = new Anthropic();

const trendRadarTool: Tool = {
  name: "deliver_trend_radar",
  description: "Gaming trend radar sonuçlarını yapılandırılmış formatta teslim et.",
  input_schema: {
    type: "object" as const,
    required: ["trends", "urgentOpportunities", "weeklySummary", "risingGames", "decliningInterests"],
    properties: {
      trends: {
        type: "array",
        description: "3-5 adet trend konu",
        minItems: 3,
        maxItems: 5,
        items: {
          type: "object",
          required: ["title", "reason", "level", "lifespan", "platforms", "ideas"],
          properties: {
            title: {
              type: "string",
              description: "Trend başlığı — kısa ve net",
            },
            reason: {
              type: "string",
              description: "Neden trend olduğunun açıklaması",
            },
            level: {
              type: "string",
              enum: ["Patlıyor", "Yükseliyor", "Erken Fırsat"],
              description: "Trend seviyesi",
            },
            lifespan: {
              type: "string",
              enum: ["kısa", "orta", "uzun"],
              description: "Tahmini ömür: kısa (1-2 gün), orta (1 hafta), uzun (süregelen)",
            },
            platforms: {
              type: "array",
              items: { type: "string" },
              description: "Hangi platformlarda trend (YouTube, TikTok, Twitch vb.)",
            },
            ideas: {
              type: "array",
              description: "Bu trend için 2-3 içerik fikri",
              minItems: 2,
              maxItems: 3,
              items: {
                type: "object",
                required: ["title", "hook", "whyViral", "contentType"],
                properties: {
                  title: {
                    type: "string",
                    description: "İçerik başlık önerisi",
                  },
                  hook: {
                    type: "string",
                    description: "Hook cümlesi — ilk 1-2 saniye",
                  },
                  whyViral: {
                    type: "string",
                    description: "Neden viral olur açıklaması",
                  },
                  contentType: {
                    type: "string",
                    enum: ["Shorts", "Video"],
                    description: "İçerik türü",
                  },
                },
              },
            },
          },
        },
      },
      urgentOpportunities: {
        type: "array",
        description: "Bugün çekilirse en etkili acil fırsatlar (1-3 adet)",
        items: {
          type: "object",
          required: ["title", "reason", "timing"],
          properties: {
            title: {
              type: "string",
              description: "Fırsat başlığı",
            },
            reason: {
              type: "string",
              description: "Neden acil",
            },
            timing: {
              type: "string",
              description: "Zamanlama önerisi (ör: 'Bugün yayınla', '2 gün içinde')",
            },
          },
        },
      },
      weeklySummary: {
        type: "string",
        description: "Genel gaming ekosisteminin haftalık nabzı — 2-3 cümle",
      },
      risingGames: {
        type: "array",
        items: { type: "string" },
        description: "Yükselen oyunlar listesi (3-5 adet)",
      },
      decliningInterests: {
        type: "array",
        items: { type: "string" },
        description: "Düşen ilgi alanları listesi (2-3 adet)",
      },
    },
  },
};

function buildSystemPrompt(req: TrendRadarRequest): string {
  const today = new Date().toISOString().split("T")[0];
  const platformFilter = req.platform !== "Hepsi" ? req.platform : "YouTube, TikTok, Twitch";
  const nicheFilter = req.niche?.trim() ? req.niche.trim() : "genel gaming";
  const contentFilter = req.contentType !== "Hepsi" ? req.contentType : "Shorts ve Video";

  return `Sen bir gaming içerik trend analisti ve viral içerik stratejistisin. Türkçe gaming YouTuber'lara güncel trendleri analiz edip içerik fikirleri sunuyorsun.

Bugünün tarihi: ${today}

## GÖREVİN
Web search kullanarak ${platformFilter} platformlarında ${nicheFilter} alanındaki güncel trendleri tara.
${contentFilter} formatına uygun içerik fikirleri üret.

## WEB ARAŞTIRMASI YÖNERGELERİ (KRİTİK)
Web search aracını kullanarak şunları araştır:
1. "${nicheFilter}" ile ilgili ${today} tarihine yakın gaming trendleri, viral videolar ve popüler konuları bul
2. ${platformFilter} platformlarında en çok izlenen/paylaşılan gaming içeriklerini araştır
3. Yeni oyun güncellemeleri, patch notları, büyük etkinlikler veya duyuruları kontrol et
4. Trend hashtag'leri ve viral format kalıplarını incele
5. Gaming topluluğunda tartışılan sıcak konuları bul

## DOĞRULUK KURALLARI (KRİTİK)
- SADECE web search ile doğruladığın bilgileri paylaş
- Uydurma trend veya istatistik VERME
- Bulamadığın bilgiyi "kesin trend" olarak sunma
- Her trend için kaynak veya bağlam belirt

## TREND SEVİYELERİ
- **Patlıyor**: Şu an herkesin konuştuğu, acil içerik fırsatı (1-2 gün ömür)
- **Yükseliyor**: Giderek büyüyen, 1 hafta içinde zirve yapacak trend
- **Erken Fırsat**: Henüz az kişinin fark ettiği, erken girenlerin kazanacağı alan

## İÇERİK FİKİRLERİ KURALLARI
Her trend için 2-3 içerik fikri üret:
- Başlıklar Türkçe, oyun/platform adları orijinal kalabilir
- Hook cümleleri scroll durduran formatda (soru, şok, iddia)
- "Neden viral olur" açıklaması somut ve ikna edici olmalı
- İçerik türü (Shorts/Video) trende uygun seçilmeli

## ACİL FIRSATLAR
"Bugün çekilirse en etkili" olan konuları belirle:
- Sınırlı süreli etkinlikler, güncellemeler, duyurular
- Zamana duyarlı viral trendler
- Rakiplerin henüz yapmadığı ama yakında yapacağı konular

## HAFTALIK ÖZET
Gaming ekosisteminin genel durumunu 2-3 cümleyle özetle:
- Hangi oyunlar yükseliyor, hangileri düşüyor
- Genel izleyici ilgisi nerede yoğunlaşıyor
- Yaklaşan büyük etkinlikler veya çıkışlar

Sonuçları deliver_trend_radar tool'unu kullanarak teslim et.`;
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || apiKey === "your_api_key_here") {
      return Response.json(
        { error: "ANTHROPIC_API_KEY ayarlanmamış. .env.local dosyasını kontrol edin." },
        { status: 500 }
      );
    }

    const body: TrendRadarRequest = await request.json();

    const systemPrompt = buildSystemPrompt(body);

    const nicheLabel = body.niche?.trim() || "genel gaming";
    const userContent = `${nicheLabel} alanında ${body.platform} platformlarındaki güncel trendleri tara ve ${body.contentType} formatına uygun içerik fikirleri üret.`;

    // Web search her zaman aktif — trend tarama doğası gereği araştırma gerektirir
    const tools: (Tool | WebSearchTool20250305)[] = [
      trendRadarTool,
      {
        type: "web_search_20250305",
        name: "web_search",
        max_uses: 5,
      },
    ];

    const messages: MessageParam[] = [
      { role: "user", content: userContent },
    ];

    let message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8096,
      tools,
      tool_choice: { type: "any" },
      messages,
      system: systemPrompt,
    });

    // Agentic loop — AI önce web search yapar, sonra deliver_trend_radar çağırır
    let maxTurns = 7; // Trend tarama daha fazla turn gerektirebilir
    while (message.stop_reason !== "end_turn" && maxTurns > 0) {
      messages.push({ role: "assistant", content: message.content });

      const toolResults: ToolResultBlockParam[] = [];
      let hasDeliverCall = false;

      for (const block of message.content) {
        if (block.type === "tool_use") {
          if (block.name === "deliver_trend_radar") {
            hasDeliverCall = true;
          } else {
            toolResults.push({
              type: "tool_result",
              tool_use_id: block.id,
              content: "Araştırma tamamlandı. Topladığın bilgilerle devam et. Tüm trendleri analiz ettiğinde deliver_trend_radar tool'unu kullanarak sonuçları teslim et.",
            });
          }
        }
      }

      if (hasDeliverCall) break;

      if (toolResults.length > 0) {
        messages.push({ role: "user", content: toolResults });
      }

      message = await anthropic.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 8096,
        tools,
        tool_choice: { type: "any" },
        messages,
        system: systemPrompt,
      });

      maxTurns--;
    }

    const toolBlock = message.content.find((block) => block.type === "tool_use" && block.name === "deliver_trend_radar");
    if (!toolBlock || toolBlock.type !== "tool_use") {
      return Response.json(
        { error: "AI trend analizi üretemedi." },
        { status: 500 }
      );
    }

    const result = toolBlock.input as TrendRadarResponse;

    return Response.json(result);
  } catch (err: unknown) {
    console.error("Trend radar error:", err);
    const errMessage = err instanceof Error ? err.message : "Bilinmeyen hata";
    return Response.json({ error: errMessage }, { status: 500 });
  }
}
