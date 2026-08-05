import { ConferenceCalendarApp } from "@/components/ConferenceCalendarApp";
import { readConferenceData, readSyncStatus } from "@/lib/conference-data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [conferences, syncStatus] = await Promise.all([
    readConferenceData(),
    readSyncStatus(),
  ]);

  return (
    <ConferenceCalendarApp
      initialConferences={conferences}
      initialSyncStatus={syncStatus}
      year={new Date().getFullYear()}
    />
  );
}
