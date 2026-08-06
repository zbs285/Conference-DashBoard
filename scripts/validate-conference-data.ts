import { readFile } from "node:fs/promises";
import path from "node:path";
import { CONFERENCE_SUBJECTS, type ConferenceCatalogEntry, type ConferenceRecord } from "@/lib/conference-types";

const YEAR = 2026;
const root = process.cwd();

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

  const expectedIds = new Set(catalog.filter((entry) => !entry.inactiveYears.includes(YEAR)).map((entry) => entry.id));
  const recordIds = new Set<string>();
  for (const record of records) {
    assert(record.year === YEAR, `${record.id} has unexpected year ${record.year}`);
    assert(expectedIds.has(record.seriesId), `${record.id} is absent or inactive in the ${YEAR} catalog`);
    assert(!recordIds.has(record.seriesId), `Duplicate ${YEAR} record: ${record.seriesId}`);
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
      assert(record.overallStart.startsWith(`${YEAR}-`) && record.overallEnd.startsWith(`${YEAR}-`), `Out-of-year dates for ${record.id}`);
      assert(record.overallStart <= record.overallEnd, `Reversed dates for ${record.id}`);
    }
    if (record.status === "confirmed") assert(record.sources.length > 0, `Confirmed record lacks official sources: ${record.id}`);
  }

  for (const expectedId of expectedIds) assert(recordIds.has(expectedId), `Missing active ${YEAR} record: ${expectedId}`);
  const counts = Object.fromEntries(["甲", "乙", "丙"].map((priority) => [priority, records.filter((record) => record.priority === priority).length]));
  console.log(`Conference data valid: ${records.length} active ${YEAR} records (${Object.entries(counts).map(([key, value]) => `${key} ${value}`).join(" · ")}).`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Conference data validation failed");
  process.exitCode = 1;
});
