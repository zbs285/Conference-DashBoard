import type { ConferenceSourceConfig, ParsedConferenceCandidate } from "@/lib/conference-types";
import { parseOfficialPage } from "@/lib/sync/parse-page";

export function aaaiParser(source: ConferenceSourceConfig, html: string, year: number): ParsedConferenceCandidate {
  return parseOfficialPage(source, html, year, { preferredKeywords: ["conference", "will be held", "program overview"] });
}
