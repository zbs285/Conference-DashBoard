import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ConferenceEvent, ConferenceLocation, ConferenceRecord, ConferenceSource, SourceSupport } from "@/lib/conference-types";

/**
 * One-off 2027 curation pass, mirroring apply-2026-official-audit.ts.
 * Location data below was transcribed from the official 2027 conference pages
 * fetched during the 2027-12 audit; LICS / ACM MM / FM dates were verified on
 * their official pages the same way but need manual entry because the pages
 * hide the dates from the text parser (or timed out during sync).
 */

const CONFERENCE_FILE = path.join(process.cwd(), "data", "conferences.json");
const YEAR = 2027;
const VERIFIED_AT = new Date().toISOString();

interface LocationSeed {
  city: string | null;
  country: string | null;
  region?: string | null;
  venue?: string | null;
}

const LOCATIONS: Record<string, LocationSeed> = {
  aaai: { city: "Montréal", country: "Canada", venue: "Palais des congrès de Montréal" },
  fast: { city: "Renton", country: "United States", region: "WA" },
  vr: { city: "Melbourne", country: "Australia" },
  ppopp: { city: "Salt Lake City", country: "United States", region: "UT" },
  ndss: { city: "Seoul", country: "South Korea", venue: "Grand InterContinental Seoul Parnas Hotel" },
  asplos: { city: "Heraklion", country: "Greece", region: "Crete" },
  eurosys: { city: "Rabat", country: "Morocco" },
  icse: { city: "Dublin", country: "Ireland", venue: "The Convention Centre Dublin" },
  iclr: { city: null, country: "United States", region: "California" },
  aistats: { city: "Montreal", country: "Canada" },
  chi: { city: "Pittsburgh", country: "United States", region: "PA" },
  www: { city: "Dublin", country: "Ireland" },
  nsdi: { city: "Providence", country: "United States", region: "RI" },
  naacl: { city: "San Francisco", country: "United States", region: "CA" },
  pldi: { city: "Atlanta", country: "United States", region: "GA", venue: "Hyatt Regency Atlanta" },
  sigmod: { city: "Huntington Beach", country: "United States", region: "CA" },
  cvpr: { city: "Seattle", country: "United States", region: "WA" },
  icaps: { city: "Columbia", country: "United States", region: "SC" },
  "usenix-atc": { city: "Rennes", country: "France" },
  osdi: { city: "Baltimore", country: "United States", region: "MD", venue: "Hyatt Regency Baltimore Inner Harbor" },
  fse: { city: "Shenzhen", country: "China" },
  gecco: { city: "Kraków", country: "Poland" },
  cav: { city: "Amsterdam", country: "Netherlands" },
  icml: { city: "Rio de Janeiro", country: "Brazil", venue: "Riocentro Convention and Event Center" },
  ijcai: { city: "Kyoto", country: "Japan" },
  sigcomm: { city: "Bangkok", country: "Thailand", venue: "Queen Sirikit National Convention Center" },
  siggraph: { city: "Anaheim", country: "United States", region: "CA" },
  "usenix-security": { city: "Denver", country: "United States", region: "CO", venue: "Hyatt Regency Denver at Colorado Convention Center" },
  acl: { city: "Kyoto", country: "Japan" },
  vldb: { city: "Athens", country: "Greece", venue: "InterContinental Athenaeum Athens" },
  issta: { city: "Singapore", country: "Singapore" },
  ijcb: { city: "Foz do Iguaçu", country: "Brazil" },
  iccv: { city: "Hong Kong", country: "China", venue: "Hong Kong Convention and Expo Centre (HKCEC)" },
  "acm-mm": { city: "Hong Kong", country: "China", venue: "AsiaWorld-Expo" },
  ubicomp: { city: "Seoul", country: "South Korea", venue: "Grand Walkerhill Seoul" },
  cscw: { city: "Philadelphia", country: "United States", region: "PA" },
  mobicom: { city: "Athens", country: "Greece" },
  ase: { city: "El Paso", country: "United States", region: "TX", venue: "El Paso Convention Center" },
  sc: { city: "Denver", country: "United States", region: "CO", venue: "Colorado Convention Center" },
  rtss: { city: "Naples", country: "Italy" },
  icdar: { city: null, country: "Malaysia" },
  fm: { city: "Athens", country: "Greece" },
};

// Events transcribed from official 2027 pages; keyword-guessed single-day
// artifacts are removed.
const EVENT_FIXES: Record<string, ConferenceEvent[]> = {
  www: [{ type: "main", label: "Main Conference", start: "2027-05-12", end: "2027-05-14" }],
  lics: [
    { type: "workshop", label: "Workshops", start: "2027-06-19", end: "2027-06-20" },
    { type: "main", label: "Main Conference", start: "2027-06-21", end: "2027-06-24" },
  ],
  ijcai: [{ type: "other", label: "Hengqin satellite event", start: "2027-08-15", end: "2027-08-17" }],
};

// Manual date entries for records the pipeline could not verify automatically.
const MANUAL_RECORDS: Record<string, { overallStart: string; overallEnd: string; supports: SourceSupport[] }> = {
  lics: { overallStart: "2027-06-19", overallEnd: "2027-06-24", supports: ["overall_dates", "events"] },
  "acm-mm": { overallStart: "2027-11-08", overallEnd: "2027-11-12", supports: ["overall_dates", "location"] },
  fm: { overallStart: "2027-10-18", overallEnd: "2027-10-22", supports: ["overall_dates", "location", "events"] },
};

const CLEAR_EVENTS = new Set(["rtss"]);

function toLocation(seed: LocationSeed): ConferenceLocation {
  return { city: seed.city, country: seed.country, region: seed.region ?? null, role: "main", venue: seed.venue ?? null };
}

function withSupports(sources: ConferenceSource[], supports: SourceSupport[]): ConferenceSource[] {
  if (!sources.length) return sources;
  return [{ ...sources[0], supports: [...new Set([...sources[0].supports, ...supports])].slice(0, 4) as SourceSupport[] }, ...sources.slice(1)];
}

async function main() {
  const raw = await readFile(CONFERENCE_FILE, "utf8");
  const conferences = JSON.parse(raw) as ConferenceRecord[];
  let touched = 0;

  for (const record of conferences) {
    if (record.year !== YEAR) continue;
    const series = record.seriesId;
    const manual = MANUAL_RECORDS[series];
    const locations = LOCATIONS[series];
    const events = EVENT_FIXES[series];
    const clearEvents = CLEAR_EVENTS.has(series);

    if (manual) {
      record.overallStart = manual.overallStart;
      record.overallEnd = manual.overallEnd;
      record.status = record.locations.length ? "confirmed" : "partial";
      record.notes = null;
      record.lastVerifiedAt = VERIFIED_AT;
      record.sources = withSupports(record.sources, manual.supports);
      touched += 1;
    }
    if (clearEvents && record.events.length) {
      record.events = [];
      touched += 1;
    }
    if (events) {
      record.events = events;
      record.status = record.locations.length || LOCATIONS[series] ? "confirmed" : "partial";
      record.sources = withSupports(record.sources, ["events"]);
      touched += 1;
    }
    if (locations) {
      record.locations = [toLocation(locations)];
      record.status = record.overallStart && record.overallEnd ? "confirmed" : record.status;
      record.sources = withSupports(record.sources, ["location"]);
      touched += 1;
    }
    if (series === "ijcai" && record.locations.length && !record.locations.some((location) => location.role === "satellite")) {
      record.locations.push({ city: "Hengqin", country: "China", region: null, role: "satellite", venue: null });
      touched += 1;
    }
    if (series === "neurips") {
      record.notes = "NeurIPS 2027 official site is not published yet (neurips.cc/Conferences/2027 returns 404); run sync again once it goes live.";
      touched += 1;
    }
  }

  const tempPath = `${CONFERENCE_FILE}.${process.pid}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(conferences, null, 2)}\n`, "utf8");
  await rename(tempPath, CONFERENCE_FILE);
  const yearRecords = conferences.filter((record) => record.year === YEAR);
  const dated = yearRecords.filter((record) => record.overallStart).length;
  const located = yearRecords.filter((record) => record.locations.length).length;
  console.log(`2027 curation applied (${touched} mutations): ${dated}/${yearRecords.length} dated, ${located}/${yearRecords.length} with locations.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Curation failed");
  process.exitCode = 1;
});
