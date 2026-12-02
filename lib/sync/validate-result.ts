import type { ConferenceRecord, ConferenceSourceConfig, ParsedConferenceCandidate } from "../conference-types";

export interface ValidationResult { valid: boolean; reasons: string[]; }

function normalize(value: string): string { return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }

export function validateResult(candidate: ParsedConferenceCandidate, source: ConferenceSourceConfig, oldRecord: ConferenceRecord, html: string, finalUrl: string, year: number): ValidationResult {
  const reasons: string[] = [];
  let hostname = "";
  try { hostname = new URL(finalUrl).hostname.toLowerCase(); } catch { reasons.push("Invalid final URL"); }
  if (!source.officialDomains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))) reasons.push(`Redirected to non-official domain ${hostname || "unknown"}`);

  const normalizedPage = normalize(html.slice(0, 300_000));
  const identityTokens = [source.name, oldRecord.name, oldRecord.fullName]
    .map(normalize)
    .flatMap((name) => name.split(" ").filter((token) => token.length >= 3));
  if (!identityTokens.some((token) => normalizedPage.includes(token))) reasons.push("Page does not contain the expected conference identity");
  if (!normalizedPage.includes(String(year))) reasons.push(`Page does not contain year ${year}`);
  if (!candidate.overallStart || !candidate.overallEnd) reasons.push("No reliable event date range found");
  if (candidate.confidence < 0.72) reasons.push(`Confidence ${candidate.confidence.toFixed(2)} is below the update threshold`);
  if (candidate.status === "tba" || candidate.status === "tentative") reasons.push(`Official page marks dates as ${candidate.status}`);

  if (candidate.overallStart && candidate.overallEnd) {
    const start = new Date(`${candidate.overallStart}T00:00:00Z`);
    const end = new Date(`${candidate.overallEnd}T00:00:00Z`);
    const duration = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
    if (start.getUTCFullYear() !== year || end.getUTCFullYear() !== year) reasons.push("Date range falls outside the configured year");
    if (duration < 1 || duration > 31) reasons.push(`Implausible conference duration: ${duration} days`);
    const datesDiffer = candidate.overallStart !== oldRecord.overallStart || candidate.overallEnd !== oldRecord.overallEnd;
    const strongDateEvidence = candidate.evidence.some((evidence) =>
      evidence.startsWith("JSON-LD") ||
      /conference\s+dates|meeting\s+dates|overall\s+conference|will\s+(?:take\s+place|be\s+held)|conference\s+(?:takes\s+place|is\s+held)/i.test(evidence) ||
      // Hero-banner announcements name the series next to the dates, e.g.
      // "ICLR 2027 … California April 26-30, 2027". Accept them only when the
      // evidence line pairs the target year and a series token with a venue /
      // event word, and carries no deadline vocabulary.
      (evidence.includes(String(year)) &&
        /(conference|symposium|meeting|workshop|tutorial|venue|program|schedule|held|place|expo)/i.test(evidence) &&
        !/deadline|notification|rebuttal|submission|camera[ -]?ready/i.test(evidence) &&
        identityTokens.some((token) => evidence.toLowerCase().includes(token))),
    );
    if (datesDiffer && !strongDateEvidence) reasons.push("A differing date range lacks explicit conference-date evidence");
    if (datesDiffer && duration < 2) reasons.push("A single date cannot replace an existing or TBA conference range");
  }
  return { valid: reasons.length === 0, reasons };
}
