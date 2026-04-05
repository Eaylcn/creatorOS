import { YouTubeTranscriptApi } from "@playzone/youtube-transcript/dist/api";

const api = new YouTubeTranscriptApi();

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== "string") {
      return Response.json(
        { error: "YouTube URL'si gerekli." },
        { status: 400 }
      );
    }

    // Extract video ID from various YouTube URL formats
    const videoId = extractVideoId(url);
    if (!videoId) {
      return Response.json(
        { error: "Geçerli bir YouTube URL'si girin." },
        { status: 400 }
      );
    }

    // List available transcripts
    const transcriptList = await api.list(videoId);

    // Try to fetch: Turkish first, then any available language
    let transcript;
    try {
      transcript = await transcriptList.findTranscript(["tr", "en"]).fetch();
    } catch {
      // Fallback: try generated transcripts
      try {
        transcript = await transcriptList.findGeneratedTranscript(["tr", "en"]).fetch();
      } catch {
        // Last resort: get whatever is available
        const allTranscripts = transcriptList.getAllTranscripts();
        if (allTranscripts.length === 0) {
          return Response.json(
            { error: "Bu video için altyazı bulunamadı." },
            { status: 404 }
          );
        }
        transcript = await allTranscripts[0].fetch();
      }
    }

    if (!transcript || transcript.length === 0) {
      return Response.json(
        { error: "Bu video için altyazı bulunamadı." },
        { status: 404 }
      );
    }

    // Convert to SBV-like format with timestamps for chapter detection
    const sbvLines: string[] = [];
    for (const entry of transcript) {
      const startSec = entry.start;
      const endSec = startSec + entry.duration;
      sbvLines.push(`${formatSbvTime(startSec)},${formatSbvTime(endSec)}\n${entry.text}`);
    }

    const sbvText = sbvLines.join("\n\n");
    const lang = transcript.languageCode;

    // Fetch video metadata (title, description) from YouTube page
    const metadata = await fetchVideoMetadata(videoId);

    return Response.json({
      transcript: sbvText,
      lang,
      isGenerated: transcript.isGenerated,
      fallback: lang !== "tr",
      title: metadata.title,
      description: metadata.description,
    });
  } catch (err: unknown) {
    console.error("Transcript fetch error:", err);

    const message = err instanceof Error ? err.message : "Bilinmeyen hata";

    if (message.includes("Unavailable") || message.includes("VideoUnavailable")) {
      return Response.json(
        { error: "Video bulunamadı veya erişilemiyor." },
        { status: 404 }
      );
    }
    if (message.includes("Disabled") || message.includes("TranscriptsDisabled")) {
      return Response.json(
        { error: "Bu videoda altyazılar devre dışı bırakılmış." },
        { status: 404 }
      );
    }
    if (message.includes("TooMany") || message.includes("IpBlocked") || message.includes("RequestBlocked")) {
      return Response.json(
        { error: "Çok fazla istek gönderildi. Biraz bekleyip tekrar deneyin." },
        { status: 429 }
      );
    }

    return Response.json({ error: message }, { status: 500 });
  }
}

/** Fetch video title and description from YouTube page meta tags */
async function fetchVideoMetadata(videoId: string): Promise<{ title: string; description: string }> {
  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "tr-TR,tr;q=0.9,en;q=0.8",
      },
    });

    if (!res.ok) return { title: "", description: "" };

    const html = await res.text();

    // Extract title from og:title meta tag
    const titleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]*)"/)
      ?? html.match(/<meta\s+name="title"\s+content="([^"]*)"/)
      ?? html.match(/<title>([^<]*)<\/title>/);
    const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : "";

    // Extract description from og:description meta tag
    const descMatch = html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/)
      ?? html.match(/<meta\s+name="description"\s+content="([^"]*)"/) ;
    let description = descMatch ? decodeHtmlEntities(descMatch[1]) : "";

    // og:description is often truncated — try to get full description from ytInitialData
    const ytDataMatch = html.match(/var\s+ytInitialData\s*=\s*(\{[\s\S]+?\});\s*<\/script>/);
    if (ytDataMatch) {
      try {
        const ytData = JSON.parse(ytDataMatch[1]);
        const videoDesc = ytData?.contents?.twoColumnWatchNextResults?.results?.results?.contents
          ?.find((c: Record<string, unknown>) => c.videoPrimaryInfoRenderer || c.videoSecondaryInfoRenderer);

        // Try secondary info renderer for full description
        const secondaryInfo = ytData?.contents?.twoColumnWatchNextResults?.results?.results?.contents
          ?.find((c: Record<string, unknown>) => c.videoSecondaryInfoRenderer)?.videoSecondaryInfoRenderer;

        if (secondaryInfo?.attributedDescription?.content) {
          description = secondaryInfo.attributedDescription.content;
        } else if (secondaryInfo?.description?.runs) {
          description = secondaryInfo.description.runs.map((r: { text: string }) => r.text).join("");
        }

        // If we still don't have a good description, check primary info
        if (!description && videoDesc?.videoPrimaryInfoRenderer?.description?.runs) {
          description = videoDesc.videoPrimaryInfoRenderer.description.runs.map((r: { text: string }) => r.text).join("");
        }
      } catch {
        // JSON parse failed, keep the meta tag description
      }
    }

    return { title, description };
  } catch {
    return { title: "", description: "" };
  }
}

/** Decode HTML entities like &amp; &quot; etc */
function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/");
}

/** Extract YouTube video ID from various URL formats */
function extractVideoId(input: string): string | null {
  // Already a video ID (11 chars)
  if (/^[a-zA-Z0-9_-]{11}$/.test(input.trim())) {
    return input.trim();
  }

  try {
    const url = new URL(input);

    // youtube.com/watch?v=ID
    if (url.searchParams.has("v")) {
      return url.searchParams.get("v");
    }

    // youtu.be/ID or youtube.com/shorts/ID or youtube.com/embed/ID
    const pathMatch = url.pathname.match(/^\/(shorts\/|embed\/)?([a-zA-Z0-9_-]{11})/);
    if (pathMatch) {
      return pathMatch[2];
    }
  } catch {
    // Not a valid URL
  }

  return null;
}

/** Convert seconds to SBV timestamp format: H:MM:SS.mmm */
function formatSbvTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  const ms = Math.round((totalSeconds % 1) * 1000);
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;
}
