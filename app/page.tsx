import { ConferenceCalendarApp } from "@/components/ConferenceCalendarApp";
import { readConferenceData, readSyncStatus } from "@/lib/conference-data";

export default async function Home() {
  const [conferences, syncStatus] = await Promise.all([
    readConferenceData(),
    readSyncStatus(),
  ]);

  // Default to the newest year that actually has records, so freshly synced
  // data (e.g. 2027 loaded in late 2026) is visible without waiting for
  // New Year. The header switcher can jump between locally available years.
  const availableYears = [...new Set(conferences.map((conference) => conference.year))].sort((a, b) => b - a);
  const year = availableYears[0] ?? new Date().getFullYear();

  // Static deployments (GitHub Pages) bake the data in at build time: no sync
  // button and no stale-data banner, just a "last published" timestamp.
  const staticMode = process.env.STATIC_EXPORT === "1";
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  return (
    <ConferenceCalendarApp
      initialConferences={conferences}
      initialSyncStatus={syncStatus}
      initialYear={year}
      availableYears={availableYears.length ? availableYears : [year]}
      staticMode={staticMode}
      basePath={basePath}
    />
  );
}
