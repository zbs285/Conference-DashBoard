import { readFile } from "node:fs/promises";
import path from "node:path";
import { CONFERENCE_SUBJECTS, type ConferenceCatalogEntry, type ConferenceRecord } from "@/lib/conference-types";

const root = process.cwd();

// Validated every year present in conferences.json; pass --year=2027 to check a single year.
const yearArgument = process.argv.find((value) => /^--year=\d{4}$/.test(value));
const onlyYear = yearArgument ? Number(yearArgument.split("=")[1]) : null;

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(path.join(root, "data", file), "utf8")) as T;
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

async function main() {
  const [catalog, records] = await Promise.all([
    readJson<ConferenceCatalogEntry[]>("conference-catalog.json"),
    readJson<ConferenceRecord[]>("conferences.json"),
  ]);

  assert(Array.isArray(catalog) && catalog.length > 0, "conference-catalog.json must contain records");
  assert(Array.isArray(records), "conferences.json must be an array");

  const catalogIds = new Set<string>();
  for (const entry of catalog) {
    assert(!catalogIds.has(entry.id), `Duplicate catalog id: ${entry.id}`);
    catalogIds.add(entry.id);
    assert(["甲", "乙", "丙"].includes(entry.priority), `Invalid priority for ${entry.id}`);
    assert(["A", "B", "C"].includes(entry.ccfRank), `Invalid CCF rank for ${entry.id}`);
    assert(CONFERENCE_SUBJECTS.includes(entry.subject), `Invalid subject for ${entry.id}: ${entry.subject}`);
  }

  const years = [...new Set(records.map((record) => record.year))].sort((a, b) => a - b).filter((year) => onlyYear === null || year === onlyYear);
  assert(years.length > 0, onlyYear ? `No records found for year ${onlyYear}` : "conferences.json contains no records");
  const summaries: string[] = [];

  for (const year of years) {
    const yearRecords = records.filter((record) => record.year === year);
    const expectedIds = new Set(catalog.filter((entry) => !entry.inactiveYears.includes(year)).map((entry) => entry.id));
    const recordIds = new Set<string>();
    for (const record of yearRecords) {
      assert(expectedIds.has(record.seriesId), `${record.id} is absent or inactive in the ${year} catalog`);
      assert(!recordIds.has(record.seriesId), `Duplicate ${year} record: ${record.seriesId}`);
      recordIds.add(record.seriesId);
      assert(["甲", "乙", "丙"].includes(record.priority), `Invalid priority for ${record.id}`);
      assert(["A", "B", "C"].includes(record.ccfRank), `Invalid CCF rank for ${record.id}`);
      assert(Boolean(record.subject && record.publisher && record.catalogUrl), `Missing catalog metadata for ${record.id}`);
      const catalogEntry = catalog.find((entry) => entry.id === record.seriesId);
      assert(catalogEntry, `Missing catalog entry for ${record.id}`);
      assert(record.subject === catalogEntry.subject, `Subject mismatch for ${record.id}: ${record.subject} != ${catalogEntry.subject}`);
      assert(record.priority === catalogEntry.priority, `Priority mismatch for ${record.id}: ${record.priority} != ${catalogEntry.priority}`);
      assert(record.ccfRank === catalogEntry.ccfRank, `CCF rank mismatch for ${record.id}: ${record.ccfRank} != ${catalogEntry.ccfRank}`);
      assert(Boolean(record.overallStart) === Boolean(record.overallEnd), `Incomplete overall date range for ${record.id}`);
      if (record.overallStart && record.overallEnd) {
        assert(record.overallStart.startsWith(`${year}-`) && record.overallEnd.startsWith(`${year}-`), `Out-of-year dates for ${record.id}`);
        assert(record.overallStart <= record.overallEnd, `Reversed dates for ${record.id}`);
      }
      if (record.status === "confirmed") assert(record.sources.length > 0, `Confirmed record lacks official sources: ${record.id}`);
    }
    for (const expectedId of expectedIds) assert(recordIds.has(expectedId), `Missing active ${year} record: ${expectedId}`);
    const counts = Object.fromEntries(["甲", "乙", "丙"].map((priority) => [priority, yearRecords.filter((record) => record.priority === priority).length]));
    const dated = yearRecords.filter((record) => record.overallStart && record.overallEnd).length;
    summaries.push(`${year}: ${yearRecords.length} records (${Object.entries(counts).map(([key, value]) => `${key} ${value}`).join(" · ")}), ${dated} with official dates`);
  }

  console.log(`Conference data valid: ${summaries.join(" | ")}.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Conference data validation failed");
  process.exitCode = 1;
});
