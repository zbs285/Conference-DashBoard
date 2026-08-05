import type { ConferenceSourceConfig, ParsedConferenceCandidate } from "@/lib/conference-types";
import { parseOfficialPage } from "@/lib/sync/parse-page";

export function icmlParser(source: ConferenceSourceConfig, html: string, year: number): ParsedConferenceCandidate {
  return parseOfficialPage(source, html, year, { preferredKeywords: ["meeting dates", "main conference", "workshops", "expo talks"] });
}
