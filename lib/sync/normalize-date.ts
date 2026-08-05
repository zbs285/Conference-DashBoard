const MONTHS: Record<string, number> = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
  may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9,
  september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
};

const NEGATIVE = /submission|abstract\s+(?:submission\s+)?deadline|paper\s+(?:submission\s+)?deadline|notification|camera[ -]?ready|author\s+response|rebuttal|review(?:er)?\s+deadline/i;
const POSITIVE = /conference|meeting|venue|program|schedule|workshop|tutorial|expo|in-person|held\s+in|taking\s+place|main\s+(?:conference|sessions|program)/i;

export interface DateRangeCandidate {
  start: string;
  end: string;
  context: string;
  score: number;
}

function iso(year: number, month: number, day: number): string | null {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function contextScore(context: string): number {
  let score = 0.42;
  if (POSITIVE.test(context)) score += 0.34;
  if (/overall\s+conference|conference\s+dates|meeting\s+dates|will\s+(?:take\s+place|be\s+held)/i.test(context)) score += 0.18;
  if (NEGATIVE.test(context)) score -= 0.68;
  if (/tentative|provisional|to\s+be\s+announced|\bTBA\b|\bTBD\b/i.test(context)) score -= 0.18;
  return Math.max(0, Math.min(1, score));
}

function addCandidate(results: DateRangeCandidate[], fullText: string, index: number, rawLength: number, start: string | null, end: string | null) {
  if (!start || !end || start > end) return;
  const context = fullText.slice(Math.max(0, index - 105), Math.min(fullText.length, index + rawLength + 105)).replace(/\s+/g, " ").trim();
  const score = contextScore(context);
  if (score <= 0.12) return;
  results.push({ start, end, context, score });
}

export function extractDateRanges(text: string, year: number): DateRangeCandidate[] {
  const normalized = text.replace(/[–—−]/g, "-").replace(/\s+/g, " ");
  const results: DateRangeCandidate[] = [];
  const monthPattern = Object.keys(MONTHS).sort((a, b) => b.length - a.length).join("|");
  const patterns: Array<{ regex: RegExp; parse: (match: RegExpExecArray) => [string | null, string | null] }> = [
    {
      regex: new RegExp(`\\b(${monthPattern})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s*[-]\\s*(${monthPattern})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?[,]?\\s+(${year})\\b`, "gi"),
      parse: (m) => [iso(Number(m[5]), MONTHS[m[1].toLowerCase()], Number(m[2])), iso(Number(m[5]), MONTHS[m[3].toLowerCase()], Number(m[4]))],
    },
    {
      regex: new RegExp(`\\b(${monthPattern})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s*[-]\\s*(\\d{1,2})(?:st|nd|rd|th)?[,]?\\s+(${year})\\b`, "gi"),
      parse: (m) => [iso(Number(m[4]), MONTHS[m[1].toLowerCase()], Number(m[2])), iso(Number(m[4]), MONTHS[m[1].toLowerCase()], Number(m[3]))],
    },
    {
      regex: new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*[-]\\s*(\\d{1,2})(?:st|nd|rd|th)?\\s+(${monthPattern})[,]?\\s+(${year})\\b`, "gi"),
      parse: (m) => [iso(Number(m[4]), MONTHS[m[3].toLowerCase()], Number(m[1])), iso(Number(m[4]), MONTHS[m[3].toLowerCase()], Number(m[2]))],
    },
    {
      regex: new RegExp(`\\b(${monthPattern})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?[,]?\\s+(${year})\\s*[-]\\s*(${monthPattern})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?[,]?\\s+(${year})\\b`, "gi"),
      parse: (m) => [iso(Number(m[3]), MONTHS[m[1].toLowerCase()], Number(m[2])), iso(Number(m[6]), MONTHS[m[4].toLowerCase()], Number(m[5]))],
    },
    {
      regex: new RegExp(`\\b(${year})-(\\d{2})-(\\d{2})\\s*(?:to|through|[-])\\s*(${year})-(\\d{2})-(\\d{2})\\b`, "gi"),
      parse: (m) => [iso(Number(m[1]), Number(m[2]), Number(m[3])), iso(Number(m[4]), Number(m[5]), Number(m[6]))],
    },
    {
      regex: new RegExp(`\\b(${monthPattern})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?[,]?\\s+(${year})\\b`, "gi"),
      parse: (m) => { const date = iso(Number(m[3]), MONTHS[m[1].toLowerCase()], Number(m[2])); return [date, date]; },
    },
    {
      regex: new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${monthPattern})[,]?\\s+(${year})\\b`, "gi"),
      parse: (m) => { const date = iso(Number(m[3]), MONTHS[m[2].toLowerCase()], Number(m[1])); return [date, date]; },
    },
  ];

  for (const { regex, parse } of patterns) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(normalized)) !== null) {
      const [start, end] = parse(match);
      addCandidate(results, normalized, match.index, match[0].length, start, end);
    }
  }

  const unique = new Map<string, DateRangeCandidate>();
  for (const candidate of results) {
    const key = `${candidate.start}/${candidate.end}`;
    const previous = unique.get(key);
    if (!previous || previous.score < candidate.score) unique.set(key, candidate);
  }
  return [...unique.values()].sort((a, b) => b.score - a.score || a.start.localeCompare(b.start));
}

export function normalizeStructuredDate(value: unknown, year: number): string | null {
  if (typeof value !== "string") return null;
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match || Number(match[1]) !== year) return null;
  return iso(Number(match[1]), Number(match[2]), Number(match[3]));
}
