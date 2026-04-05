/**
 * Parse SBV subtitle content and extract timestamps + plain text.
 * SBV format: timestamp lines like "0:00:00.000,0:00:02.500" followed by text lines.
 */

interface SbvEntry {
  startTime: string; // "HH:MM:SS" format for chapters
  text: string;
}

export function parseSbv(sbvContent: string): SbvEntry[] {
  const lines = sbvContent.trim().split("\n");
  const entries: SbvEntry[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    // Match SBV timestamp line: "H:MM:SS.mmm,H:MM:SS.mmm"
    const tsMatch = line.match(
      /^(\d+):(\d{2}):(\d{2})\.\d{3},\d+:\d{2}:\d{2}\.\d{3}$/
    );

    if (tsMatch) {
      const hours = parseInt(tsMatch[1]);
      const minutes = parseInt(tsMatch[2]);
      const seconds = parseInt(tsMatch[3]);

      const totalMinutes = hours * 60 + minutes;
      const startTime = `${String(totalMinutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

      // Collect text lines until next blank line or timestamp
      i++;
      const textLines: string[] = [];
      while (i < lines.length) {
        const textLine = lines[i].trim();
        if (
          textLine === "" ||
          /^\d+:\d{2}:\d{2}\.\d{3},/.test(textLine)
        ) {
          break;
        }
        textLines.push(textLine);
        i++;
      }

      if (textLines.length > 0) {
        entries.push({ startTime, text: textLines.join(" ") });
      }
    } else {
      i++;
    }
  }

  return entries;
}

/** Extract plain transcript text from SBV content */
export function extractTranscriptText(sbvContent: string): string {
  return parseSbv(sbvContent)
    .map((e) => e.text)
    .join(" ");
}

/** Extract major timestamp markers for chapter suggestions (roughly every N minutes) */
export function extractChapterTimestamps(
  sbvContent: string
): { time: string; text: string }[] {
  const entries = parseSbv(sbvContent);
  if (entries.length === 0) return [];

  // Return timestamps at roughly equal intervals, max ~8-10 markers
  const step = Math.max(1, Math.floor(entries.length / 8));
  const chapters: { time: string; text: string }[] = [];

  for (let i = 0; i < entries.length; i += step) {
    chapters.push({
      time: entries[i].startTime,
      text: entries[i].text.substring(0, 60),
    });
  }

  return chapters;
}
