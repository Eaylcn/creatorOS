import Anthropic from "@anthropic-ai/sdk";
import type { Tool } from "@anthropic-ai/sdk/resources/messages";
import { extractTranscriptText } from "@/lib/sbv-parser";
import type { ShortsAnalysisRequest, ShortsAnalysisResponse } from "@/lib/types";

const anthropic = new Anthropic();

const shortsAnalysisTool: Tool = {
  name: "deliver_shorts_analysis",
  description: "Shorts analiz sonuçlarını yapılandırılmış formatta teslim et.",
  input_schema: {
    type: "object" as const,
    required: [
      "score",
      "hookAnalysis",
      "flowAnalysis",
      "ctaAnalysis",
      "titleAnalysis",
      "descriptionAnalysis",
      "seriesPotential",
      "improvements",
    ],
    properties: {
      score: {
        type: "object",
        required: ["overall", "hook", "flow", "cta", "seo"],
        properties: {
          overall: { type: "number", description: "Genel puan (0-10)" },
          hook: { type: "number", description: "Hook gücü puanı (0-10)" },
          flow: { type: "number", description: "İçerik akışı puanı (0-10)" },
          cta: { type: "number", description: "CTA etkinliği puanı (0-10)" },
          seo: { type: "number", description: "SEO skoru (0-10)" },
        },
      },
      hookAnalysis: {
        type: "object",
        required: ["current", "verdict", "comment", "alternatives"],
        properties: {
          current: { type: "string", description: "Mevcut hook cümlesi" },
          verdict: {
            type: "string",
            enum: ["Güçlü", "Orta", "Zayıf"],
            description: "Hook verdikti",
          },
          comment: { type: "string", description: "Hook hakkında detaylı değerlendirme" },
          alternatives: {
            type: "array",
            description: "3 alternatif hook önerisi",
            items: {
              type: "object",
              required: ["text", "approach", "why"],
              properties: {
                text: { type: "string", description: "Alternatif hook metni" },
                approach: { type: "string", description: "Yaklaşım (Soru/Şok/İddia vb.)" },
                why: { type: "string", description: "Neden daha iyi olduğu" },
              },
            },
          },
        },
      },
      flowAnalysis: {
        type: "object",
        required: ["timeline", "dropoffPoint", "retentionTip"],
        properties: {
          timeline: {
            type: "array",
            description: "Saniye saniye içerik haritası",
            items: {
              type: "object",
              required: ["range", "status", "note"],
              properties: {
                range: { type: "string", description: "Zaman aralığı (ör: 0-3s)" },
                status: {
                  type: "string",
                  enum: ["strong", "medium", "weak"],
                  description: "Bu bölümün gücü",
                },
                note: { type: "string", description: "Bu bölüm hakkında not" },
              },
            },
          },
          dropoffPoint: {
            type: "string",
            description: "İzleyicinin en çok kaybolduğu nokta ve nedeni",
          },
          retentionTip: {
            type: "string",
            description: "Retention artırma ipucu",
          },
        },
      },
      ctaAnalysis: {
        type: "object",
        required: ["current", "verdict", "alternatives", "timingTip"],
        properties: {
          current: { type: "string", description: "Mevcut CTA (yoksa 'CTA bulunamadı')" },
          verdict: {
            type: "string",
            enum: ["Güçlü", "Orta", "Zayıf"],
            description: "CTA verdikti",
          },
          alternatives: {
            type: "array",
            description: "3 alternatif CTA önerisi",
            items: {
              type: "object",
              required: ["text", "style"],
              properties: {
                text: { type: "string", description: "CTA metni" },
                style: { type: "string", description: "CTA stili (Etkileşim/Yönlendirme/Abone)" },
              },
            },
          },
          timingTip: { type: "string", description: "CTA zamanlama önerisi" },
        },
      },
      titleAnalysis: {
        type: "object",
        required: ["current", "charCount", "issues", "alternatives"],
        properties: {
          current: { type: "string", description: "Mevcut başlık" },
          charCount: { type: "number", description: "Mevcut başlığın karakter sayısı" },
          issues: {
            type: "array",
            items: { type: "string" },
            description: "Başlık hakkında değerlendirme maddeleri",
          },
          alternatives: {
            type: "array",
            description: "3 alternatif başlık önerisi",
            items: {
              type: "object",
              required: ["text", "badge"],
              properties: {
                text: { type: "string", description: "Alternatif başlık" },
                badge: { type: "string", description: "Başlık tipi (Kişisel/Bilgi/Şok vb.)" },
              },
            },
          },
        },
      },
      descriptionAnalysis: {
        type: "object",
        required: ["current", "issues", "optimized"],
        properties: {
          current: { type: "string", description: "Mevcut açıklama" },
          issues: {
            type: "array",
            items: { type: "string" },
            description: "Açıklama sorunları",
          },
          optimized: {
            type: "string",
            description: "Optimize edilmiş açıklama önerisi (hashtag'ler dahil, 300-500 karakter)",
          },
        },
      },
      seriesPotential: {
        type: "array",
        description: "3-5 seri fikri",
        items: {
          type: "object",
          required: ["title", "description"],
          properties: {
            title: { type: "string", description: "Seri başlığı" },
            description: { type: "string", description: "Seri açıklaması ve potansiyeli" },
          },
        },
      },
      improvements: {
        type: "object",
        required: ["strengths", "weaknesses", "nextTime"],
        properties: {
          strengths: {
            type: "array",
            items: { type: "string" },
            description: "Shorts'un güçlü yanları (3-5 madde)",
          },
          weaknesses: {
            type: "array",
            items: { type: "string" },
            description: "Geliştirilmesi gereken alanlar (3-5 madde)",
          },
          nextTime: {
            type: "array",
            items: { type: "string" },
            description: "Bir dahakine denenecek şeyler (3-5 madde)",
          },
        },
      },
    },
  },
};

function buildSystemPrompt(req: ShortsAnalysisRequest): string {
  let prompt = `Sen bir YouTube Shorts/Reels uzmanısın. Türkçe gaming içerik üreticilerine Shorts analizi yapıyorsun.

Görevin: Verilen Shorts içeriğini (başlık, açıklama, transkript) uçtan uca analiz edip detaylı bir değerlendirme paketi üretmek.

## Analiz Kuralları

### Genel Skor Kartı (score)
- 10 üzerinden genel puan ve alt puanlar ver
- Alt puanlar: hook gücü, içerik akışı, CTA etkinliği, SEO skoru
- Adil ve gerçekçi puanla — abartma veya çok sert olma

### Hook Analizi (hookAnalysis)
- Mevcut hook cümlesini (ilk 1-2 saniye konuşma) tespit et
- "Güçlü", "Orta" veya "Zayıf" verdikti ver
- Neden bu verdikti verdiğini açıkla
- 3 alternatif hook öner: biri soru bazlı, biri şok/iddia, biri kişisel deneyim
- Her alternatif için neden daha etkili olacağını açıkla

### İçerik Akışı Analizi (flowAnalysis)
- Transkripti saniye bazlı bölümlere ayır (ör: 0-3s, 3-8s, 8-15s...)
- Her bölüm için "strong", "medium" veya "weak" durumu belirle
- İzleyicinin nerede kaybolacağını tahmin et
- Retention artırma ipucu ver

### CTA Değerlendirmesi (ctaAnalysis)
- Mevcut CTA'yı tespit et (yoksa "CTA bulunamadı" yaz)
- "Güçlü", "Orta" veya "Zayıf" verdikti ver
- 3 alternatif CTA öner (etkileşim, yönlendirme, abone odaklı)
- En uygun CTA zamanlamasını öner

### Başlık Analizi (titleAnalysis)
- Mevcut başlığı analiz et (karakter sayısı, SEO, merak uyandırma)
- Sorunları/güçlü yanları listele
- 3 alternatif başlık öner (her biri farklı yaklaşım)

### Açıklama Analizi (descriptionAnalysis)
- Mevcut açıklamayı analiz et
- Sorunları listele
- Optimize edilmiş açıklama öner (300-500 karakter, hashtag'ler dahil)

### Seri Potansiyeli (seriesPotential)
- Bu Shorts'tan çıkartılabilecek 3-5 seri fikri öner
- Her biri için başlık + kısa açıklama

### İyileştirmeler (improvements)
- Güçlü yanları listele (3-5 madde)
- Geliştirilmesi gereken alanları listele (3-5 madde, somut ve uygulanabilir)
- "Bir dahakine şunu dene" tavsiyeleri (3-5 madde)`;

  // Dictionary entries
  if (req.dictionaryEntries.length > 0) {
    prompt += `\n\n### Sözlük Düzeltmeleri
Transkriptte aşağıdaki yanlış yazımları doğru halleriyle değiştirerek kullan:
${req.dictionaryEntries.map((e) => `- "${e.wrong}" → "${e.correct}"`).join("\n")}`;
  }

  prompt += `

## Bilgiler
- Oyun: ${req.gameName || "Belirtilmemiş"}
${req.notes ? `- Ek Notlar: ${req.notes}` : ""}

## Çıktı
Sonuçları deliver_shorts_analysis tool'unu kullanarak teslim et.`;

  return prompt;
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

    const body: ShortsAnalysisRequest = await request.json();

    if (!body.title && !body.transcript) {
      return Response.json(
        { error: "En az bir başlık veya transkript gerekli." },
        { status: 400 }
      );
    }

    // Try SBV parsing, fallback to raw text
    const parsedTranscript = body.transcript
      ? extractTranscriptText(body.transcript).trim() || body.transcript.trim()
      : "";

    const systemPrompt = buildSystemPrompt(body);

    const userContent = [
      body.title ? `Başlık: ${body.title}` : null,
      body.description ? `Açıklama: ${body.description}` : null,
      parsedTranscript ? `Transkript:\n${parsedTranscript}` : null,
    ]
      .filter(Boolean)
      .join("\n\n");

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8096,
      tools: [shortsAnalysisTool],
      tool_choice: { type: "tool", name: "deliver_shorts_analysis" },
      messages: [
        {
          role: "user",
          content: `Aşağıdaki Shorts içeriğini analiz et ve detaylı değerlendirme paketini üret:\n\n${userContent}`,
        },
      ],
      system: systemPrompt,
    });

    const toolBlock = message.content.find((block) => block.type === "tool_use");
    if (!toolBlock || toolBlock.type !== "tool_use") {
      return Response.json(
        { error: "AI yanıt üretemedi." },
        { status: 500 }
      );
    }

    const result = toolBlock.input as ShortsAnalysisResponse;

    return Response.json(result);
  } catch (err: unknown) {
    console.error("Shorts analysis error:", err);
    const errMessage = err instanceof Error ? err.message : "Bilinmeyen hata";
    return Response.json({ error: errMessage }, { status: 500 });
  }
}
