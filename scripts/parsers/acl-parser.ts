import type { ConferenceSourceConfig, ParsedConferenceCandidate } from "@/lib/conference-types";
import { parseOfficialPage } from "@/lib/sync/parse-page";

export function aclParser(source: ConferenceSourceConfig, html: string, year: number): ParsedConferenceCandidate {
  return parseOfficialPage(source, html, year, { preferredKeywords: ["overall conference", "main conference", "workshops", "tutorials"] });
}
