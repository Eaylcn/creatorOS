import Anthropic from "@anthropic-ai/sdk";
import type { Tool, WebSearchTool20250305, MessageParam, ToolResultBlockParam } from "@anthropic-ai/sdk/resources/messages";
import { extractTranscriptText } from "@/lib/sbv-parser";
import type { ShortsGeneratorRequest, ShortsGeneratorResponse } from "@/lib/types";

const anthropic = new Anthropic();

const shortsGeneratorTool: Tool = {
  name: "deliver_shorts_ideas",
  description: "Shorts fikir ve senaryolarını yapılandırılmış formatta teslim et.",
  input_schema: {
    type: "object" as const,
    required: ["ideas"],
    properties: {
      ideas: {
        type: "array",
        description: "3 adet Shorts fikri",
        items: {
          type: "object",
          required: ["title", "description", "hashtags", "hook", "cta", "scenario"],
          properties: {
            title: {
              type: "string",
              description: "Shorts başlığı — emoji, merak uyandıran, 40-60 karakter",
            },
            description: {
              type: "string",
              description: "SEO açıklaması, 300-500 karakter",
            },
            hashtags: {
              type: "array",
              items: { type: "string" },
              description: "10-15 adet Shorts trend hashtag'leri",
            },
            hook: {
              type: "string",
              description: "İlk 1 saniye için scroll durduran hook cümlesi",
            },
            cta: {
              type: "string",
              description: "Etkileşim artırıcı kapanış CTA cümlesi",
            },
            scenario: {
              type: "array",
              description: "DaVinci Resolve'da birebir uygulanabilir detaylı senaryo — minimum 6-8 adım",
              minItems: 6,
              items: {
                type: "object",
                required: ["timeRange", "visual", "audio"],
                properties: {
                  timeRange: {
                    type: "string",
                    description: "Zaman aralığı (ör: 0-3s, 3-8s)",
                  },
                  visual: {
                    type: "string",
                    description: "Görsel açıklama — ekranda ne gösterilecek, kamera hareketi, kompozisyon detayı",
                  },
                  audio: {
                    type: "string",
                    description: "Ses/konuşma — ne söylenecek veya hangi müzik/efekt kullanılacak",
                  },
                  text: {
                    type: "string",
                    description: "Ekran üstü metin/altyazı (opsiyonel)",
                  },
                  effect: {
                    type: "string",
                    description: "Görsel efekt önerisi — zoom, speed ramp, glitch, shake, geçiş tipi vb. (opsiyonel)",
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

function buildSystemPrompt(req: ShortsGeneratorRequest, parsedTranscript?: string): string {
  const isGaming = req.subMode === "gaming";
  const isFromVideo = !!req.transcript;
  const webSearch = !!req.webSearchEnabled;
  const today = new Date().toISOString().split("T")[0];

  let prompt = `Sen bir YouTube Shorts uzmanısın. Türkçe ${isGaming ? "gaming" : "yazılım/oyun geliştirme"} içerik üreticilerine Shorts fikirleri ve senaryolar üretiyorsun.

Bugünün tarihi: ${today}

Görevin: Verilen bilgilere göre 3 adet Shorts fikri üretmek. Her fikir eksiksiz, kapsamlı ve hemen uygulamaya hazır olmalı.

## DOĞRULUK KURALLARI (KRİTİK)
- Oyun/proje hakkında SADECE doğruluğundan emin olduğun bilgileri kullan
- Uydurma oyun mekanikleri, karakter isimleri, güncellemeler veya istatistikler VERME
- Bilmediğin detayları "bu oyunda..." diye kesin konuşarak yazma — genel format öner, kullanıcı kendi bilgisiyle doldursun
- Web araştırması yaptıysan, bulduğun bilgileri kullan; bulamadıysan "genel gaming trend" formatlarına yönel

## Kurallar

### Başlık (title)
- Shorts algoritmasına optimize, emoji içeren, merak uyandıran
- 40-60 karakter arası
- Güncel ${today} tarihine uygun trend formatları kullan
- Başlık Türkçe olmalı ama oyun/proje adları orijinal kalabilir
- Kanıtlanmış başlık formatları: "Bunu biliyor muydun?", "Kimse bunu yapmıyor!", "1 dakikada...", "Bu [X] gerçek mi?!", "[Oyun]'da herkesin kaçırdığı şey!"

### Açıklama (description)
- SEO dostu, 300-500 karakter
- Anahtar kelime yoğun, aranabilir
- İlk 2 satır hook niteliğinde — feed'de görünen kısım bu
- Açıklama sonunda ilgili hashtag'lerden 3-5 tanesini doğal şekilde yerleştir
- Oyun/proje adını açıklamada en az 2 kez geçir (SEO)

### Hashtag Paketi (hashtags)
- 10-15 adet
- Shorts trend hashtag'leri (#shorts, #gaming, oyun adı vb.)
- TR + EN karışık
- Denge: 3-4 geniş kitle (#shorts #gaming #viral) + 3-4 niş (#[oyunadı] #[oyuntürü]) + 3-4 trend (#fyp #keşfet #shortsyoutube)

### Hook Cümlesi (hook)
- İlk 1 saniyede söylenecek scroll durduran cümle
- Soru, şok edici iddia veya merak boşluğu formatında
- Kısa ve net — maksimum 10-12 kelime
- Kanıtlanmış hook pattern'leri: "Bu [X]'i biliyor muydun?", "Herkes yanlış yapıyor!", "[Sayı] saniyede...", "Sakın bunu yapma!", "Bunu ilk kez görüyorsun!"

### CTA Önerisi (cta)
- Video sonunda etkileşim artırıcı kapanış cümlesi
- Yorum, beğeni veya takip yönlendirmesi
- Soru formatı tercih et (yorum almak için): "Sen de denedin mi?", "Hangi yöntem daha iyi?"

### Detaylı Senaryo (scenario) — MİNİMUM 6-8 ADIM
- DaVinci Resolve'da birebir uygulanabilir
- Saniye saniye zaman aralıkları (ör: 0-3s, 3-8s, 8-15s...)
- Her adım için:
  - visual: Ekranda ne gösterilecek — kamera açısı, kompozisyon, ne gösterileceğinin detayı
  - audio: Ne söylenecek (kelimesi kelimesine script) veya hangi müzik/efekt kullanılacak
  - text: Ekran üstü metin/altyazı — font stili ve pozisyon önerisi dahil
  - effect: Görsel efekt önerisi — zoom in/out, speed ramp, glitch, shake, whip pan, geçiş tipi
- Toplam 30-60 saniye arası
- Tempolu, dikkat dağıtmayan bir akış
- İlk 3 saniye MUTLAKA dikkat çekici olmalı (hook anı)
- Son 5 saniye CTA + abone yönlendirmesi içermeli`;

  if (isGaming && isFromVideo && parsedTranscript) {
    prompt += `

## Özel Görev: Mevcut Videodan Shorts Çıkarma
Aşağıdaki video transkriptini analiz edip en viral potansiyelli 3 anı tespit et.
Her Shorts fikri videodaki belirli bir ana dayanmalı.
Zaman damgalarını kullanarak hangi bölümden çıkarılacağını belirt.`;

    // Video başlık ve açıklama bilgisi varsa ekle
    if (req.videoTitle || req.videoDescription) {
      prompt += `

### Kaynak Video Bilgileri`;
      if (req.videoTitle) prompt += `\n- Video Başlığı: ${req.videoTitle}`;
      if (req.videoDescription) prompt += `\n- Video Açıklaması: ${req.videoDescription}`;
      prompt += `

Bu bilgileri kullanarak videonun konusunu, oyun adını ve bağlamını daha iyi anla.
Shorts fikirlerini orijinal videonun temasıyla uyumlu üret.`;
    }

    prompt += `

### Viral An Tespit Kriterleri
- Duygusal yoğunluk: şaşkınlık, heyecan, korku, komedi anları
- Bilgi değeri: "bunu bilmiyordum!" dedirtecek anlar
- Görsel etki: epik sahneler, nadir olaylar, beklenmedik sonuçlar
- Kırpılabilirlik: bağlamdan bağımsız anlaşılabilir anlar`;

    if (webSearch) {
      prompt += `

### Web Araştırması Yönergeleri (${today})
Web search aracını kullanarak GERÇEK ve GÜNCEL bilgileri araştır:
1. "${req.gameName || "bu oyun"}" ile ilgili ${today} tarihine yakın YouTube Shorts trendlerini bul
2. Bu oyunun güncel durumunu araştır (son güncelleme, popüler konular, topluluk tartışmaları)
3. Rakip kanalların bu oyun hakkında en çok izlenen Shorts başlıklarını incele
4. Araştırma sonuçlarını fikirlere yansıt — SADECE doğruladığın bilgileri kullan, uydurmak YASAK`;
    }
  }

  if (isGaming && !isFromVideo) {
    prompt += `

## Bilgiler
- Oyun: ${req.gameName || "Belirtilmemiş"}
- Kullanıcı İsteği: ${req.prompt || "Genel Shorts fikri"}
- Tür: ${req.shortsType || "Belirtilmemiş"}

### Serbest Fikir Modu Stratejisi
- Bu oyun hakkında GERÇEK bilinen viral Shorts formatlarını düşün
- Oyunun en dikkat çekici mekaniklerini, easter egg'lerini veya topluluk trendlerini hedefle
- Her fikir farklı bir açıdan yaklaşmalı (bilgi, komedi, şok, rehber gibi)
- Emin olmadığın oyun detaylarını kesin ifadelerle sunma — genel format öner`;

    if (webSearch) {
      prompt += `

### Web Araştırması Yönergeleri (${today})
Web search aracını kullanarak GERÇEK ve GÜNCEL bilgileri araştır:
1. "${req.gameName || "gaming"}" oyununu araştır — ne tür bir oyun, güncel durumu, son güncellemeler
2. Bu oyun hakkında ${today} tarihine yakın YouTube Shorts trendlerini ve popüler hashtag'leri bul
3. Rakip gaming kanallarının bu oyunla ilgili viral Shorts başlık formatlarını incele
4. Araştırma sonuçlarını doğrudan fikirlere yansıt — SADECE doğruladığın bilgileri kullan
5. Oyun hakkında bulamadığın bilgileri UYDURMA — bunun yerine genel viral format öner`;
    }
  }

  if (!isGaming) {
    prompt += `

## VibeCoding Shorts
Bu Shorts'lar yazılım/oyun geliştirme (VibeCoding) temalı.
- Proje: ${req.projectName || "Belirtilmemiş"}
- Kullanıcı İsteği: ${req.prompt || "Genel VibeCoding Shorts fikri"}
- Tür: ${req.shortsType || "Belirtilmemiş"}`;

    // Proje detayları varsa ekle
    if (req.projectDescription || req.projectStory || req.projectMechanics || req.projectUniqueMechanics) {
      prompt += `

### Proje Detayları`;
      if (req.projectDescription) prompt += `\n- Açıklama: ${req.projectDescription}`;
      if (req.projectStory) prompt += `\n- Hikaye: ${req.projectStory}`;
      if (req.projectMechanics) prompt += `\n- Mekanikler: ${req.projectMechanics}`;
      if (req.projectUniqueMechanics) prompt += `\n- Benzersiz Mekanikler: ${req.projectUniqueMechanics}`;
      if (req.projectDevStage) prompt += `\n- Geliştirme Aşaması: ${req.projectDevStage}`;

      prompt += `

Bu proje bilgilerini Shorts fikirlerine doğrudan yansıt:
- Projenin benzersiz mekaniklerini öne çıkaran fikirler üret
- Hikayesini kısa ve ilgi çekici şekilde anlatacak format öner
- Geliştirme aşamasına uygun içerik öner (ör: prototip ise "nasıl başladım", yayında ise "oyunu deneyin")`;
    }

    prompt += `

### VibeCoding Shorts Stratejisi
- Kodlama sürecini eğlenceli ve erişilebilir göster
- Hızlandırılmış geliştirme footage'ı öner (timelapse coding)
- Teknik detayları basit ve etkileyici anlat
- Kanıtlanmış formatlar: "Nasıl yaptım?", "1 dakikada bu özelliği ekledim", "Sıfırdan X yaptım", "Bu bug'ı bulan var mı?"
- Kod gösterimi varsa: syntax highlight, zoom-in, adım adım build-up öner
- Topluluk etkileşimi: "Sen olsan nasıl yazardın?" tarzı CTA'lar
- Proje bilgisi verildiyse, her fikri projenin gerçek özelliklerine dayandır`;

    if (webSearch) {
      prompt += `

### Web Araştırması Yönergeleri (${today})
Web search aracını kullanarak GERÇEK ve GÜNCEL bilgileri araştır:
1. Yazılım/gamedev Shorts trendlerini araştır — ${today} tarihine yakın (coding shorts, devlog shorts, vibecoding)
2. Popüler dev influencer'ların viral Shorts formatlarını incele
3. "${req.projectName || "indie game dev"}" ile ilgili güncel topluluk ilgisini ve trend konuları bul
4. Araştırma sonuçlarını doğrudan fikirlere yansıt — SADECE doğruladığın bilgileri kullan`;
    }
  }

  // Dictionary entries
  if (req.dictionaryEntries.length > 0) {
    prompt += `

### Sözlük Düzeltmeleri
Aşağıdaki yanlış yazımları doğru halleriyle kullan:
${req.dictionaryEntries.map((e) => `- "${e.wrong}" → "${e.correct}"`).join("\n")}`;
  }

  if (req.notes) {
    prompt += `

### Ek Notlar
${req.notes}`;
  }

  prompt += `

## Çıktı Kuralları
Sonuçları deliver_shorts_ideas tool'unu kullanarak teslim et. Tam 3 adet Shorts fikri üret.

Her fikir için:
- Başlık: 40-60 karakter, emoji + merak boşluğu
- Açıklama: 300-500 karakter, SEO optimize
- Hashtag: 10-15 adet (niş + geniş denge)
- Hook: Maksimum 10-12 kelime, scroll durduran
- CTA: Soru formatında etkileşim artırıcı
- Senaryo: MİNİMUM 6-8 adım, her adımda visual + audio + text + effect detaylı
- Senaryoda sözlü script'ler kelimesi kelimesine yazılmalı (sadece "konu hakkında konuş" gibi belirsiz ifadeler YASAK)

KRİTİK: Uydurma bilgi verme. Emin olmadığın oyun/proje detaylarını kesin ifadeyle sunma.`;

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

    const body: ShortsGeneratorRequest = await request.json();

    // Validate: at least some input must be provided
    const hasTranscript = body.transcript && body.transcript.trim().length > 0;
    const hasPrompt = body.prompt && body.prompt.trim().length > 0;
    const hasGameName = body.gameName && body.gameName.trim().length > 0;
    const hasProjectName = body.projectName && body.projectName.trim().length > 0;

    if (!hasTranscript && !hasPrompt && !hasGameName && !hasProjectName) {
      return Response.json(
        { error: "En az bir giriş alanı doldurulmalı." },
        { status: 400 }
      );
    }

    // Parse transcript if provided
    let parsedTranscript: string | undefined;
    if (hasTranscript) {
      const parsed = extractTranscriptText(body.transcript!).trim();
      parsedTranscript = parsed || body.transcript!.trim();
    }

    const systemPrompt = buildSystemPrompt(body, parsedTranscript);

    // Build user message
    let userContent = "Aşağıdaki bilgilere göre 3 adet Shorts fikri ve senaryosu üret:\n\n";

    if (body.videoTitle) {
      userContent += `Video Başlığı: ${body.videoTitle}\n`;
    }
    if (body.videoDescription) {
      userContent += `Video Açıklaması: ${body.videoDescription}\n\n`;
    }
    if (parsedTranscript) {
      userContent += `Video Transkripti:\n${parsedTranscript}\n\n`;
    }
    if (body.gameName) {
      userContent += `Oyun: ${body.gameName}\n`;
    }
    if (body.projectName) {
      userContent += `Proje: ${body.projectName}\n`;
    }
    if (body.prompt) {
      userContent += `İstek: ${body.prompt}\n`;
    }
    if (body.shortsType) {
      userContent += `Tür: ${body.shortsType}\n`;
    }

    // Build tools array — web search only when enabled
    const tools: (Tool | WebSearchTool20250305)[] = [shortsGeneratorTool];
    if (body.webSearchEnabled) {
      tools.push({
        type: "web_search_20250305",
        name: "web_search",
        max_uses: 3,
      });
    }

    // Web search açıkken "any" — AI önce araştırır sonra deliver eder
    // Kapalıyken "tool" — doğrudan forced tool call
    const toolChoice = body.webSearchEnabled
      ? { type: "any" as const }
      : { type: "tool" as const, name: "deliver_shorts_ideas" };

    let message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8096,
      tools,
      tool_choice: toolChoice,
      messages: [
        {
          role: "user",
          content: userContent,
        },
      ],
      system: systemPrompt,
    });

    // Web search modunda AI birden fazla turn'da çalışabilir
    // Web search sonuçlarını alıp deliver_shorts_ideas çağırana kadar devam et
    if (body.webSearchEnabled) {
      const messages: MessageParam[] = [
        { role: "user", content: userContent },
      ];

      let maxTurns = 5;
      while (message.stop_reason !== "end_turn" && maxTurns > 0) {
        // Mesajın content'ini assistant olarak ekle
        messages.push({ role: "assistant", content: message.content });

        // tool_use bloklarına tool_result dön
        const toolResults: ToolResultBlockParam[] = [];
        for (const block of message.content) {
          if (block.type === "tool_use" && block.name !== "deliver_shorts_ideas") {
            toolResults.push({
              type: "tool_result",
              tool_use_id: block.id,
              content: "Araştırma tamamlandı. Şimdi deliver_shorts_ideas tool'unu kullanarak sonuçları teslim et.",
            });
          }
        }

        // deliver_shorts_ideas çağrıldıysa döngüyü kır
        const hasDeliverCall = message.content.some(
          (b) => b.type === "tool_use" && b.name === "deliver_shorts_ideas"
        );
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
    }

    const toolBlock = message.content.find((block) => block.type === "tool_use");
    if (!toolBlock || toolBlock.type !== "tool_use") {
      return Response.json(
        { error: "AI yanıt üretemedi." },
        { status: 500 }
      );
    }

    const result = toolBlock.input as ShortsGeneratorResponse;

    return Response.json(result);
  } catch (err: unknown) {
    console.error("Shorts generator error:", err);
    const errMessage = err instanceof Error ? err.message : "Bilinmeyen hata";
    return Response.json({ error: errMessage }, { status: 500 });
  }
}
