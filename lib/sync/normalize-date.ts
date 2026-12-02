const MONTHS: Record<string, number> = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
  may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9,
  september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
};

const NEGATIVE = /submission|abstract\s+(?:submission\s+)?deadline|paper\s+(?:submission\s+)?deadline|notification|camera[ -]?ready|author\s+response|rebuttal|review(?:er)?\s+deadline/i;
const POSITIVE = /conference|meeting|venue|program|schedule|workshop|tutorial|expo|in-person|held\s+in|taking\s+place|will\s+(?:take\s+place|be\s+held)|main\s+(?:conference|sessions|program)/i;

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

type RangeParser = (match: RegExpExecArray & { groups: Record<string, string | undefined> }) => [string | null, string | null];

function range(date: (groups: Record<string, string | undefined>, monthKey: string, dayKey: string) => string | null, groups: Record<string, string | undefined>, startKeys: readonly [string, string], endKeys: readonly [string, string]): [string | null, string | null] {
  const start = date(groups, startKeys[0], startKeys[1]);
  const end = date(groups, endKeys[0], endKeys[1]);
  return start && end ? [start, end] : [null, null];
}

export function extractDateRanges(text: string, year: number): DateRangeCandidate[] {
  const normalized = text.replace(/[–—−]/g, "-").replace(/\s+/g, " ");
  const results: DateRangeCandidate[] = [];
  const monthPattern = Object.keys(MONTHS).sort((a, b) => b.length - a.length).join("|");
  const day = String.raw`(?:(?:mon|tues?|wed(?:nes)?|thu(?:r|rs)?|fri|sat(?:ur)?|sun)[a-z]*\.?\s+)?(?<day>\d{1,2})(?:st|nd|rd|th)?`;
  const y = `(?<year>${year})`;
  const comma = "[,]?\\s*";

  const at = (groups: Record<string, string | undefined>, monthKey: string, dayKey: string): string | null => {
    const monthName = groups[monthKey];
    const dayNumber = groups[dayKey];
    if (!monthName || !dayNumber) return null;
    return iso(year, MONTHS[monthName.toLowerCase()], Number(dayNumber));
  };

  const patterns: Array<{ regex: RegExp; parse: RangeParser }> = [
    {
      // April 26-30, 2027 · August 7-13, 2027
      regex: new RegExp(String.raw`\b(?<m1>${monthPattern})\.?\s+${day}\s*[-]\s*(?<m2>${monthPattern})\.?\s+(?<day2>\d{1,2})(?:st|nd|rd|th)?${comma}${y}\b`, "gi"),
      parse: (m) => range(at, m.groups, ["m1", "day"], ["m2", "day2"]),
    },
    {
      // April 26 to May 1, 2027 · from February 16 to February 23, 2027
      regex: new RegExp(String.raw`\b(?<m1>${monthPattern})\.?\s+${day}\s+(?:to|through|until)\s+(?<m2>${monthPattern})\.?\s+(?<day2>\d{1,2})(?:st|nd|rd|th)?${comma}${y}\b`, "gi"),
      parse: (m) => range(at, m.groups, ["m1", "day"], ["m2", "day2"]),
    },
    {
      // 25 April - Sat 1 May 2027 · 28 June - 1 July 2027 (day-first, cross-month)
      regex: new RegExp(String.raw`${day}\s+(?<m1>${monthPattern})\.?\s*[-]\s*${day.replace("day", "day2")}\s+(?<m2>${monthPattern})\.?${comma}${y}\b`, "gi"),
      parse: (m) => range(at, m.groups, ["m1", "day"], ["m2", "day2"]),
    },
    {
      // June 27, 2027 to July 2, 2027 · June 27, 2027 - July 2, 2027 (year on both sides)
      regex: new RegExp(String.raw`\b(?<m1>${monthPattern})\.?\s+${day}${comma}(?<year1>${year})\s*(?:to|through|until|[-])\s*(?<m2>${monthPattern})\.?\s+(?<day2>\d{1,2})(?:st|nd|rd|th)?${comma}(?<year2>${year})\b`, "gi"),
      parse: (m) => range(at, m.groups, ["m1", "day"], ["m2", "day2"]),
    },
    {
      // May 3rd - 6th, 2027 · July 31 - August 6, 2027
      regex: new RegExp(String.raw`\b(?<m1>${monthPattern})\.?\s+${day}\s*[-]\s*(?<day2>\d{1,2})(?:st|nd|rd|th)?${comma}${y}\b`, "gi"),
      parse: (m) => range(at, m.groups, ["m1", "day"], ["m1", "day2"]),
    },
    {
      // 22 to 26 March 2027 · Mon 12 - Fri 16 July 2027 · 19-24 June 2027
      regex: new RegExp(String.raw`${day}\s*(?:(?:to|through|until)\s*|[-]\s*)${day.replace("day", "day2")}\s+(?<m1>${monthPattern})${comma}${y}\b`, "gi"),
      parse: (m) => range(at, m.groups, ["m1", "day"], ["m1", "day2"]),
    },
    {
      // 2027-05-10 to 2027-05-14
      regex: new RegExp(String.raw`\b(?<year1>${year})-(?<m1n>\d{2})-(?<day>\d{2})\s*(?:to|through|[-])\s*(?<year2>${year})-(?<m2n>\d{2})-(?<day2>\d{2})\b`, "gi"),
      parse: (m) => {
        const start = m.groups.year1 && m.groups.m1n && m.groups.day ? iso(year, Number(m.groups.m1n), Number(m.groups.day)) : null;
        const end = m.groups.year2 && m.groups.m2n && m.groups.day2 ? iso(year, Number(m.groups.m2n), Number(m.groups.day2)) : null;
        return start && end ? [start, end] : [null, null];
      },
    },
    {
      // May 10, 2027 (single date)
      regex: new RegExp(String.raw`\b(?<m1>${monthPattern})\.?\s+${day}${comma}${y}\b`, "gi"),
      parse: (m) => {
        const date = at(m.groups, "m1", "day");
        return date ? [date, date] : [null, null];
      },
    },
    {
      // 10 May 2027 (single date)
      regex: new RegExp(String.raw`${day}\s+(?<m1>${monthPattern})${comma}${y}\b`, "gi"),
      parse: (m) => {
        const date = at(m.groups, "m1", "day");
        return date ? [date, date] : [null, null];
      },
    },
  ];

  for (const { regex, parse } of patterns) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(normalized)) !== null) {
      const [start, end] = parse(match as RegExpExecArray & { groups: Record<string, string | undefined> });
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
