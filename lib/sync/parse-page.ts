import * as cheerio from "cheerio";
import type { ConferenceEvent, ConferenceLocation, ConferenceSourceConfig, ParsedConferenceCandidate } from "../conference-types";
import { extractDateRanges, normalizeStructuredDate } from "./normalize-date";

interface ParseOptions {
  preferredKeywords?: string[];
  eventKeywords?: Partial<Record<ConferenceEvent["type"], string[]>>;
}

function flattenJsonLd(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.flatMap(flattenJsonLd);
  if (!value || typeof value !== "object") return [];
  const record = value as Record<string, unknown>;
  return [record, ...(record["@graph"] ? flattenJsonLd(record["@graph"]) : [])];
}

function structuredLocation(value: unknown): ConferenceLocation[] {
  if (!value || typeof value !== "object") return [];
  const record = value as Record<string, unknown>;
  const address = (record.address && typeof record.address === "object" ? record.address : record) as Record<string, unknown>;
  const city = typeof address.addressLocality === "string" ? address.addressLocality : null;
  const countryValue = address.addressCountry;
  const country = typeof countryValue === "string" ? countryValue : countryValue && typeof countryValue === "object" && typeof (countryValue as Record<string, unknown>).name === "string" ? String((countryValue as Record<string, unknown>).name) : null;
  const region = typeof address.addressRegion === "string" ? address.addressRegion : null;
  const venue = typeof record.name === "string" ? record.name : null;
  return city || country || region || venue ? [{ city, country, region, role: "main", venue }] : [];
}

function explicitStatus(text: string): ParsedConferenceCandidate["status"] {
  if (/\bcancelled\b|\bcanceled\b/i.test(text)) return "cancelled";
  if (/\bpostponed\b|\brescheduled\b/i.test(text)) return "postponed";
  if (/\btentative\b|\bprovisional\b/i.test(text)) return "tentative";
  if (/to\s+be\s+announced|\bTBA\b|\bTBD\b/i.test(text)) return "tba";
  return "partial";
}

function statusEvidence(metadata: string, evidence: string[], overallStart: string | null, overallEnd: string | null): string {
  // Status words are only meaningful when they describe the conference dates we selected.
  // Scanning the whole page caused phrases such as "Tentative Program Overview" or a
  // workshop's "TBA speaker" to incorrectly turn an otherwise confirmed conference into TBA.
  const selectedDateEvidence = evidence.filter((item) => item.startsWith("Visible text:"));
  const structuredDateSummary = overallStart && overallEnd
    ? `${metadata} conference dates ${overallStart} ${overallEnd}`
    : metadata;
  return [...selectedDateEvidence, structuredDateSummary].join(" ");
}

function eventFromText(text: string, year: number, type: ConferenceEvent["type"], keywords: string[], overallStart: string | null, overallEnd: string | null): ConferenceEvent | null {
  const overallIsSingleDay = Boolean(overallStart && overallEnd && overallStart === overallEnd);
  for (const keyword of keywords) {
    const index = text.toLowerCase().indexOf(keyword.toLowerCase());
    if (index < 0) continue;
    const section = text.slice(Math.max(0, index - 30), index + keyword.length + 145);
    const candidates = extractDateRanges(section, year).filter((item) => item.score >= 0.5);
    // Keyword windows also contain neighbouring deadlines; a multi-day range
    // next to the keyword is far more likely to describe the event itself.
    const candidate = candidates.find((item) => item.start !== item.end) ?? (overallIsSingleDay ? candidates[0] : undefined);
    if (candidate) return { type, label: type === "main" ? "Main Conference" : type === "workshop" ? "Workshops" : type === "tutorial" ? "Tutorials" : type === "expo" ? "Expo" : keyword, start: candidate.start, end: candidate.end };
  }
  return null;
}

export function parseOfficialPage(source: ConferenceSourceConfig, html: string, year: number, options: ParseOptions = {}): ParsedConferenceCandidate {
  const $ = cheerio.load(html);
  $("script:not([type='application/ld+json']), style, noscript, svg").remove();
  const metadata = [$("title").text(), $("meta[name='description']").attr("content"), $("meta[property='og:title']").attr("content"), $("meta[property='og:description']").attr("content")].filter(Boolean).join(" ");
  const body = $("body").text().replace(/\s+/g, " ").trim().slice(0, 250_000);
  const text = `${metadata} ${body}`;
  const evidence: string[] = [];
  let overallStart: string | null = null;
  let overallEnd: string | null = null;
  let locations: ConferenceLocation[] = [];
  let confidence = 0;

  $("script[type='application/ld+json']").each((_, element) => {
    try {
      const nodes = flattenJsonLd(JSON.parse($(element).text()));
      for (const node of nodes) {
        const type = node["@type"];
        const types = Array.isArray(type) ? type.map(String) : [String(type || "")];
        if (!types.some((item) => /Event|Conference/i.test(item))) continue;
        const start = normalizeStructuredDate(node.startDate, year);
        const end = normalizeStructuredDate(node.endDate, year) || start;
        if (start && end) {
          overallStart = start;
          overallEnd = end;
          confidence = Math.max(confidence, 0.96);
          evidence.push("JSON-LD Event dates");
        }
        const parsedLocations = structuredLocation(node.location);
        if (parsedLocations.length) locations = parsedLocations;
      }
    } catch {
      // Invalid JSON-LD is ignored; visible official content is still parsed.
    }
  });

  if (!overallStart || !overallEnd) {
    const dateCandidates = extractDateRanges(text, year).map((candidate) => {
      const preferredBoost = options.preferredKeywords?.some((keyword) => candidate.context.toLowerCase().includes(keyword.toLowerCase())) ? 0.08 : 0;
      return { ...candidate, score: Math.min(1, candidate.score + preferredBoost) };
    }).sort((a, b) => b.score - a.score || a.start.localeCompare(b.start));
    const best = dateCandidates.find((candidate) => candidate.score >= 0.65);
    if (best) {
      // Pages often publish the event programme as consecutive blocks
      // ("May 10-11: Workshops · May 12-14: Main Conference"). The overall
      // range spans adjacent, similarly trusted blocks, not just the first.
      const overall = { ...best };
      const pool = dateCandidates.filter((candidate) => candidate !== best && candidate.score >= 0.65);
      for (let guard = 0; guard < 2; guard += 1) {
        const extension = pool
          .filter((candidate) => {
            const gapDays = Math.round((Date.parse(`${candidate.start}T00:00:00Z`) - Date.parse(`${overall.end}T00:00:00Z`)) / 86_400_000);
            return gapDays >= 0 && gapDays <= 1 && candidate.end > overall.end;
          })
          .sort((a, b) => b.end.localeCompare(a.end))[0];
        if (!extension) break;
        overall.end = extension.end;
      }
      overallStart = overall.start;
      overallEnd = overall.end;
      confidence = Math.max(confidence, best.score);
      evidence.push(`Visible text: ${best.context}`);
    }
  }

  const eventKeywords: Record<ConferenceEvent["type"], string[]> = {
    main: ["main conference", "main technical program", "main sessions", "conference program"],
    workshop: ["workshops", "workshop day"],
    tutorial: ["tutorials", "tutorial day"],
    expo: ["expo", "exhibition"],
    industry: ["industry day"],
    career: ["career fair", "careers"],
    other: [],
    ...options.eventKeywords,
  };
  const events = (Object.entries(eventKeywords) as Array<[ConferenceEvent["type"], string[]]>)
    .map(([type, keywords]) => eventFromText(text, year, type, keywords, overallStart, overallEnd))
    .filter((event): event is ConferenceEvent => Boolean(event));

  const status = explicitStatus(statusEvidence(metadata, evidence, overallStart, overallEnd));
  if (overallStart && overallEnd && locations.length && events.some((event) => event.type === "main")) confidence = Math.min(1, confidence + 0.07);
  return { overallStart, overallEnd, locations, events, status, confidence, evidence };
}
