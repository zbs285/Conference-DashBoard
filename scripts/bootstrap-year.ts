import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { conferenceSources, sourceUrlForYear, sourcesForYear } from "@/config/conference-sources";
import catalogData from "@/data/conference-catalog.json";
import type { ConferenceCatalogEntry, ConferenceRecord, ConferenceSource, ConferenceSourceConfig, ConferenceTier } from "@/lib/conference-types";

/**
 * Create baseline TBA records for a target year so `npm run sync -- --year=YYYY`
 * can verify them against official sites. The sync pipeline only updates
 * existing records, so a new year must be bootstrapped once before syncing.
 *
 * Usage:
 *   npm run bootstrap -- --year=2027
 *   npm run bootstrap -- --year=2027 --from=2026   (metadata donor year)
 */

const DATA_DIR = path.join(process.cwd(), "data");
const CONFERENCE_FILE = path.join(DATA_DIR, "conferences.json");

function parseYearArgument(flag: string): number | null {
  const argument = process.argv.find((value) => value.startsWith(`--${flag}=`));
  if (!argument) return null;
  const value = Number(argument.split("=")[1]);
  return Number.isInteger(value) && value >= 2000 && value <= 2100 ? value : null;
}

function tierForPriority(priority: ConferenceCatalogEntry["priority"]): ConferenceTier {
  return priority === "甲" || priority === "乙" ? "core" : "additional";
}

function baselineSources(source: ConferenceSourceConfig, year: number): ConferenceSource[] {
  return [{
    type: "official_conference_site",
    label: "Official Conference Website",
    url: sourceUrlForYear(source, year),
    supports: ["overall_dates"],
  }];
}

async function main() {
  const year = parseYearArgument("year");
  if (!year) throw new Error("Usage: npm run bootstrap -- --year=2027 [--from=2026]");
  const raw = await readFile(CONFERENCE_FILE, "utf8");
  const conferences = JSON.parse(raw) as ConferenceRecord[];
  if (!Array.isArray(conferences)) throw new Error("conferences.json must contain an array");
  const donorYear = parseYearArgument("from") ?? conferences.reduce((latest, record) => record.year > latest ? record.year : latest, 0);

  const catalog = catalogData as ConferenceCatalogEntry[];
  const sourcesForTargetYear = new Set(sourcesForYear(year).map((source) => source.id));
  const sourceById = new Map(conferenceSources.map((source) => [source.id, source]));
  const donorById = new Map(
    conferences
      .filter((record) => record.year === donorYear)
      .map((record) => [record.seriesId, record]),
  );

  const created: string[] = [];
  const skipped: string[] = [];
  for (const entry of catalog) {
    if (entry.inactiveYears.includes(year)) { skipped.push(`${entry.id} (catalog marks ${year} inactive)`); continue; }
    const source = sourceById.get(entry.id);
    if (!source) { skipped.push(`${entry.id} (no sync source configured)`); continue; }
    if (!sourcesForTargetYear.has(entry.id)) { skipped.push(`${entry.id} (source inactive in ${year})`); continue; }
    if (conferences.some((record) => record.seriesId === entry.id && record.year === year)) { skipped.push(`${entry.id} (${year} record already exists)`); continue; }

    // Donor records carry hand-curated presentation metadata; the catalog is
    // the fallback for series that had no record in the donor year.
    const donor = donorById.get(entry.id);
    const record: ConferenceRecord = {
      id: `${entry.id}-${year}`,
      seriesId: entry.id,
      name: donor?.name ?? entry.name,
      fullName: donor?.fullName ?? entry.fullName,
      year,
      category: donor?.category ?? entry.category,
      tier: donor?.tier ?? tierForPriority(entry.priority),
      priority: entry.priority,
      ccfRank: entry.ccfRank,
      subject: entry.subject,
      publisher: entry.publisher,
      catalogUrl: entry.catalogUrl,
      status: "tba",
      overallStart: null,
      overallEnd: null,
      locations: [],
      events: [],
      sources: baselineSources(source, year),
      lastVerifiedAt: null,
      notes: "Requires official verification",
    };
    conferences.push(record);
    created.push(entry.id);
  }

  conferences.sort((a, b) => a.seriesId.localeCompare(b.seriesId) || a.year - b.year);
  const tempPath = `${CONFERENCE_FILE}.${process.pid}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(conferences, null, 2)}\n`, "utf8");
  await rename(tempPath, CONFERENCE_FILE);

  console.log(`Bootstrap ${year} done: created ${created.length} records (donor year ${donorYear}), skipped ${skipped.length}.`);
  if (created.length) console.log(`Created: ${created.join(", ")}`);
  for (const item of skipped) console.log(`Skipped: ${item}`);
  console.log("Next step: npm run sync --year=" + year);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Unexpected bootstrap error");
  process.exitCode = 1;
});
