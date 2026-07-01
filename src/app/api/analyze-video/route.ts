import Anthropic from "@anthropic-ai/sdk";
import type { Tool } from "@anthropic-ai/sdk/resources/messages";
import { extractTranscriptText, extractChapterTimestamps } from "@/lib/sbv-parser";
import type { VideoAnalysisRequest, VideoAnalysisResponse } from "@/lib/types";

const anthropic = new Anthropic();

const videoAnalysisTool: Tool = {
  name: "deliver_video_analysis",
  description: "Video analiz sonuçlarını yapılandırılmış formatta teslim et.",
  input_schema: {
    type: "object" as const,
    required: ["titles", "descriptions", "tags", "thumbnails"],
    properties: {
      titles: {
        type: "array",
        description: "3-4 adet başlık önerisi",
        items: {
          type: "object",
          required: ["text", "tone", "badge"],
          properties: {
            text: { type: "string", description: "Başlık metni (60-80 karakter)" },
            tone: { type: "string", description: "Ton: Merak, Heyecan, Şok veya Komedi" },
            badge: { type: "string", description: "Badge: Yüksek TO, Arama Odaklı, Merak Boşluğu veya Trend" },
          },
        },
      },
      descriptions: {
        type: "array",
        description: "2 adet açıklama (SEO + Samimi)",
        items: {
          type: "object",
          required: ["label", "hook", "summary", "niche", "chapters", "hashtags"],
          properties: {
            label: { type: "string", description: "SEO / Profesyonel veya Samimi / Topluluk" },
            hook: { type: "string", description: "İlk 2 satırlık hook metni" },
            summary: { type: "string", description: "Detaylı video özeti (2-3 paragraf)" },
            niche: { type: "string", description: "Biliyor muydunuz? formatında niş bilgi" },
            chapters: {
              type: "array",
              items: {
                type: "object",
                required: ["time", "label"],
                properties: {
                  time: { type: "string", description: "Zaman damgası (ör: 00:00)" },
                  label: { type: "string", description: "Bölüm başlığı" },
                },
              },
            },
            hashtags: {
              type: "array",
              items: { type: "string" },
              description: "5-8 adet hashtag",
            },
          },
        },
      },
      tags: {
        type: "array",
        items: { type: "string" },
        description: "15-25 adet etiket (TR+EN karışık)",
      },
      thumbnails: {
        type: "array",
        description: "3 adet küçük resim konsepti",
        items: {
          type: "object",
          required: ["name", "visual", "textOverlay", "colorPalette", "aiPrompt"],
          properties: {
            name: { type: "string", description: "Konsept adı (2-3 kelime)" },
            visual: { type: "string", description: "Detaylı görsel tarif" },
            textOverlay: { type: "string", description: "Thumbnail üzeri metin (max 4-5 kelime)" },
            colorPalette: { type: "string", description: "Renk paleti ve nedeni" },
            aiPrompt: { type: "string", description: "Midjourney/DALL-E için İngilizce prompt" },
          },
        },
      },
    },
  },
};

function buildSystemPrompt(
  req: VideoAnalysisRequest,
  chapterTimestamps: { time: string; text: string }[]
): string {
  let prompt = `Sen bir YouTube SEO ve içerik optimizasyonu uzmanısın. Türkçe gaming YouTube kanalları için metadata üretiyorsun.

Görevin: Verilen video transkriptini analiz edip aşağıdaki paketi JSON formatında üretmek.

## Kurallar

### Başlıklar (titles) — 3-4 adet
- Her biri farklı ton: merak, heyecan, şok, komedi
- 60-80 karakter arası
- Oyun adı ve bölüm numarası dahil
- Algoritma dostu, tıklanma oranı yüksek
- Her başlık için "tone" (Merak/Heyecan/Şok/Komedi) ve "badge" (Yüksek TO/Arama Odaklı/Merak Boşluğu/Trend) belirt

### Açıklamalar (descriptions) — 2 adet
- Biri "SEO / Profesyonel" (label), diğeri "Samimi / Topluluk" (label)
- Her açıklama şu bölümlerden oluşur:
  - **hook**: İlk 2 satır, arama sonuçlarında görünen kısım (2-3 cümle)
  - **summary**: Detaylı, anahtar kelime yoğun 2-3 paragraf video özeti
  - **niche**: "Biliyor muydunuz?" formatında oyuna özel gerçek bir bilgi
  - **chapters**: Zaman damgalı bölümler (aşağıdaki timestamp verilerini kullan)
  - **hashtags**: 5-8 adet, oyun + tür + platform + genel gaming
- Toplam açıklama uzunluğu: 2500-4000 karakter arası`;

  // Social links injection
  const linkEntries = Object.entries(req.socialLinks).filter(([, v]) => v.trim() !== "");
  const customLinks = (req.customLinks ?? []).filter((l) => l.title.trim() && l.url.trim());
  const allLinks = [
    ...linkEntries.map(([platform, url]) => `- ${platform}: ${url}`),
    ...customLinks.map((l) => `- ${l.title}: ${l.url}`),
  ];
  if (allLinks.length > 0) {
    prompt += `\n\n### Sosyal Medya & Özel Linkler
Açıklamaların summary bölümünün sonuna şu linkleri "Bağlantılar" başlığıyla ekle:
${allLinks.join("\n")}`;
  }

  prompt += `

### Etiketler (tags) — 15-25 adet
- Türkçe + İngilizce karışık
- Oyun adı, tür, karakter isimleri, mekanikler, platform
- Virgülle ayrılmış küçük harfli etiketler

### Küçük Resim Fikirleri (thumbnails) — 3 adet
Her konsept için:
- **name**: Kısa konsept adı (2-3 kelime, ör: "Şok Anı")
- **visual**: Herkesin anlayacağı detaylı görsel tarif
- **textOverlay**: Thumbnail üzerine yazılacak metin (max 4-5 kelime, BÜYÜK HARF)
- **colorPalette**: Kullanılacak renkler ve nedeni
- **aiPrompt**: Midjourney/DALL-E için detaylı İngilizce prompt`;

  // Dictionary entries
  if (req.dictionaryEntries.length > 0) {
    prompt += `\n\n### Sözlük Düzeltmeleri
Transkriptte aşağıdaki yanlış yazımları doğru halleriyle değiştirerek kullan:
${req.dictionaryEntries.map((e) => `- "${e.wrong}" → "${e.correct}"`).join("\n")}`;
  }

  // Chapter timestamps
  if (chapterTimestamps.length > 0) {
    prompt += `\n\n### Mevcut Zaman Damgaları (Chapters için referans)
Bu zaman damgalarını chapters oluştururken kullan, anlamlı bölüm başlıkları ekle:
${chapterTimestamps.map((c) => `${c.time} — "${c.text}"`).join("\n")}`;
  }

  prompt += `

## Bilgiler
- Oyun: ${req.gameName || "Belirtilmemiş"}
- Bölüm: ${req.episode || "Belirtilmemiş"}
${req.notes ? `- Ek Notlar: ${req.notes}` : ""}

## Çıktı
Sonuçları deliver_video_analysis tool'unu kullanarak teslim et.`;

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

    const body: VideoAnalysisRequest = await request.json();

    if (!body.transcript || body.transcript.trim().length === 0) {
      return Response.json(
        { error: "Transkript alanı boş olamaz." },
        { status: 400 }
      );
    }

    const chapterTimestamps = extractChapterTimestamps(body.transcript);
    const transcriptText = extractTranscriptText(body.transcript);
    // If SBV parsing yields no text, use raw transcript (might be plain text)
    const finalTranscript = transcriptText.trim() || body.transcript.trim();

    const systemPrompt = buildSystemPrompt(body, chapterTimestamps);

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8096,
      tools: [videoAnalysisTool],
      tool_choice: { type: "tool", name: "deliver_video_analysis" },
      messages: [
        {
          role: "user",
          content: `Aşağıdaki video transkriptini analiz et ve metadata paketini üret:\n\n${finalTranscript}`,
        },
      ],
      system: systemPrompt,
    });

    // With forced tool use, the response will always contain a tool_use block
    const toolBlock = message.content.find((block) => block.type === "tool_use");
    if (!toolBlock || toolBlock.type !== "tool_use") {
      return Response.json(
        { error: "AI yanıt üretemedi." },
        { status: 500 }
      );
    }

    const result = toolBlock.input as VideoAnalysisResponse;

    return Response.json(result);
  } catch (err: unknown) {
    console.error("Video analysis error:", err);
    const errMessage = err instanceof Error ? err.message : "Bilinmeyen hata";
    return Response.json({ error: errMessage }, { status: 500 });
  }
}
