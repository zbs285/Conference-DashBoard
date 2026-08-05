import type { ConferenceSourceConfig, ParsedConferenceCandidate } from "@/lib/conference-types";
import { parseOfficialPage } from "@/lib/sync/parse-page";

export function genericParser(source: ConferenceSourceConfig, html: string, year: number): ParsedConferenceCandidate {
  return parseOfficialPage(source, html, year, { preferredKeywords: ["conference dates", "meeting dates", "will take place", "will be held"] });
}
