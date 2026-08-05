"use client";

import { useMemo, useState } from "react";
import type { ConferenceRecord, SyncResult, SyncStatusFile } from "@/lib/conference-types";
import { isStale } from "@/lib/date-utils";
import { ConferenceDrawer } from "./ConferenceDrawer";
import { ConferenceFilters, type CategoryFilter, type TierFilter } from "./ConferenceFilters";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { SyncStatus } from "./SyncStatus";
import { TbaConferenceList } from "./TbaConferenceList";
import { YearCalendar } from "./YearCalendar";

interface Props {
  initialConferences: ConferenceRecord[];
  initialSyncStatus: SyncStatusFile;
  year: number;
}

const categoryMatches: Record<CategoryFilter, (value: string) => boolean> = {
  all: () => true,
  general: (value) => value === "General AI / Machine Learning",
  nlp: (value) => value === "NLP / LLM",
  vision: (value) => value === "Computer Vision / Graphics / Multimedia",
  speech: (value) => value === "Speech / Audio AI",
  search: (value) => value === "Search / Recommendation / Data Mining",
  robotics: (value) => value === "Robotics / Embodied AI",
  other: (value) => value === "Other",
};

export function ConferenceCalendarApp({ initialConferences, initialSyncStatus, year }: Props) {
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<TierFilter>("core");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [selected, setSelected] = useState<ConferenceRecord | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatusFile>(initialSyncStatus);

  const conferences = useMemo(() => initialConferences.filter((conference) => conference.year === year), [initialConferences, year]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return conferences.filter((conference) => {
      const tierMatch = tier === "all" || conference.tier === tier;
      const categoryMatch = categoryMatches[category](conference.category);
      const searchable = [
        conference.name,
        conference.fullName,
        conference.category,
        ...conference.locations.flatMap((location) => [location.city, location.country, location.region, location.venue]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase();
      return tierMatch && categoryMatch && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [category, conferences, query, tier]);

  const dated = filtered.filter((conference) => conference.overallStart && conference.overallEnd && conference.status !== "cancelled");
  const tba = filtered.filter((conference) => !conference.overallStart || !conference.overallEnd || conference.status === "tba");

  const onSyncStateChange = (next: SyncStatusFile | SyncResult) => setSyncStatus(next);

  return (
    <main className="site-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <Header year={year} syncStatus={syncStatus} onSyncStateChange={onSyncStateChange} />
      <div className="content-shell">
        {isStale(syncStatus.lastSuccessfulSyncAt) && !syncStatus.running ? (
          <div className="stale-banner" role="status">
            <span><i />会议数据超过 24 小时未同步</span>
            <span className="stale-note">建议同步后再规划行程</span>
          </div>
        ) : null}
        <Hero conferences={conferences} year={year} />
        <ConferenceFilters
          query={query}
          tier={tier}
          category={category}
          resultCount={filtered.length}
          onQueryChange={setQuery}
          onTierChange={setTier}
          onCategoryChange={setCategory}
        />
        <YearCalendar year={year} conferences={dated} onSelect={setSelected} />
        <TbaConferenceList conferences={tba} onSelect={setSelected} />
        <SyncStatus status={syncStatus} />
      </div>
      <ConferenceDrawer conference={selected} onClose={() => setSelected(null)} />
    </main>
  );
}
