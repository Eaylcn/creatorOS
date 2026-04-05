import Anthropic from "@anthropic-ai/sdk";
import type { Tool } from "@anthropic-ai/sdk/resources/messages";
import type { WeeklyPlanRequest, WeeklyPlanResponse } from "@/lib/types";

const anthropic = new Anthropic();

const weeklyPlanTool: Tool = {
  name: "deliver_weekly_plan",
  description: "Haftalık içerik planı önerisini yapılandırılmış formatta teslim et.",
  input_schema: {
    type: "object" as const,
    required: ["suggestions", "weeklyStrategy", "rhythmTip"],
    properties: {
      suggestions: {
        type: "array",
        description: "5-7 adet günlere dağıtılmış içerik önerisi",
        items: {
          type: "object",
          required: ["date", "title", "contentType", "gameName", "reason", "hook"],
          properties: {
            date: { type: "string", description: "YYYY-MM-DD formatında tarih" },
            title: { type: "string", description: "İçerik başlığı önerisi" },
            contentType: { type: "string", enum: ["Video", "Shorts", "Livestream"], description: "İçerik türü" },
            gameName: { type: "string", description: "Oyun adı" },
            reason: { type: "string", description: "Neden bu içerik bu gün? Kısa açıklama" },
            hook: { type: "string", description: "İçerik için hook cümlesi önerisi" },
          },
        },
      },
      weeklyStrategy: {
        type: "string",
        description: "Haftalık genel strateji özeti (2-3 cümle)",
      },
      rhythmTip: {
        type: "string",
        description: "Üretim ritmi ile ilgili pratik ipucu",
      },
    },
  },
};

function buildSystemPrompt(req: WeeklyPlanRequest): string {
  const today = new Date().toISOString().split("T")[0];

  let prompt = `Sen CreatorOS'un içerik planlama asistanısın. Bugünün tarihi: ${today}.

Görevin: Bir gaming YouTube kanalı için haftalık içerik planı oluşturmak.

Hafta: ${req.weekStart} Pazartesi'den başlayan 7 günlük dönem.

KURALLAR:
- Her öneri için verilen haftanın içindeki bir gün (Pazartesi-Pazar) seç.
- İçerik türlerini dengeli dağıt: Shorts daha sık (günlük olabilir), Video haftada 2-3, Livestream haftada max 1-2.
- Hafta sonları Livestream veya eğlenceli içerik, hafta içi eğitim/bilgi içeriği tercih et.
- Her öneriye somut bir hook cümlesi yaz.
- Mevcut takvimde zaten planlanmış içerikleri tekrarlama.
- Önerileri çeşitlendir: farklı oyunlar, farklı formatlar.
- Türkçe yanıt ver.`;

  if (req.weeklyGoal) {
    prompt += `\n\nKullanıcının haftalık hedefi: "${req.weeklyGoal}"`;
  }

  if (req.focusGames.length > 0) {
    prompt += `\n\nOdak oyunlar: ${req.focusGames.join(", ")}`;
  }

  if (req.preferredTypes.length > 0) {
    prompt += `\n\nTercih edilen içerik türleri: ${req.preferredTypes.join(", ")}`;
  }

  if (req.existingItems.length > 0) {
    const existing = req.existingItems
      .map((item) => `  - ${item.date}: ${item.title} (${item.contentType}, ${item.status})`)
      .join("\n");
    prompt += `\n\nBu hafta zaten planlanmış içerikler:\n${existing}\nBunları tekrarlama, boş günleri doldur.`;
  }

  if (req.trendData) {
    prompt += `\n\nGüncel trend verileri:\n${req.trendData}\nBu trendleri önerilere yansıt.`;
  }

  return prompt;
}

export async function POST(request: Request) {
  try {
    const body: WeeklyPlanRequest = await request.json();

    const systemPrompt = buildSystemPrompt(body);

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      system: systemPrompt,
      tools: [weeklyPlanTool],
      tool_choice: { type: "tool", name: "deliver_weekly_plan" },
      messages: [
        {
          role: "user",
          content: `${body.weekStart} haftası için içerik planı oluştur. Hedef: ${body.weeklyGoal || "Düzenli ve dengeli içerik üretimi"}. Odak: ${body.focusGames.length > 0 ? body.focusGames.join(", ") : "Genel gaming"}.`,
        },
      ],
    });

    const toolBlock = response.content.find((block) => block.type === "tool_use");
    if (!toolBlock || toolBlock.type !== "tool_use") {
      return Response.json({ error: "AI yanıtı beklenen formatta değil." }, { status: 500 });
    }

    const result = toolBlock.input as WeeklyPlanResponse;
    return Response.json(result);
  } catch (err: unknown) {
    console.error("Plan week error:", err);
    const message = err instanceof Error ? err.message : "Bilinmeyen hata";
    return Response.json({ error: message }, { status: 500 });
  }
}
