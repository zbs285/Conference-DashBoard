"use client";

import { useMemo, useState } from "react";
import { CONFERENCE_PRIORITY_LABELS, type ConferenceRecord, type SyncResult, type SyncStatusFile } from "@/lib/conference-types";
import { isStale } from "@/lib/date-utils";
import { getConferenceRegionLabel } from "@/lib/location-utils";
import { ConferenceDrawer } from "./ConferenceDrawer";
import { ConferenceFilters, type CategoryFilter, type PriorityFilter } from "./ConferenceFilters";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { SyncStatus } from "./SyncStatus";
import { TbaConferenceList } from "./TbaConferenceList";
import { YearCalendar } from "./YearCalendar";

interface Props {
  initialConferences: ConferenceRecord[];
  initialSyncStatus: SyncStatusFile;
  initialYear: number;
  availableYears: number[];
  staticMode: boolean;
  basePath: string;
}

const categoryMatches: Record<CategoryFilter, (value: string) => boolean> = {
  all: () => true,
  ai: (value) => value === "人工智能",
  data: (value) => value === "数据库/数据挖掘/内容检索",
  graphics: (value) => value === "计算机图形学与多媒体",
  systems: (value) => value === "计算机体系结构/并行与分布计算/存储系统",
  network: (value) => value === "计算机网络",
  security: (value) => value === "网络与信息安全",
  software: (value) => value === "软件工程/系统软件/程序设计语言",
  theory: (value) => value === "计算机科学理论",
  human: (value) => value === "人机交互与普适计算",
  cross: (value) => value === "交叉/综合/新兴",
};

export function ConferenceCalendarApp({ initialConferences, initialSyncStatus, initialYear, availableYears, staticMode, basePath }: Props) {
  const [query, setQuery] = useState("");
  const [priorities, setPriorities] = useState<PriorityFilter[]>(["甲"]);
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [selected, setSelected] = useState<ConferenceRecord | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatusFile>(initialSyncStatus);
  const [year, setYear] = useState(initialYear);

  const conferences = useMemo(() => initialConferences.filter((conference) => conference.year === year), [initialConferences, year]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return conferences.filter((conference) => {
      const priorityMatch = priorities.includes(conference.priority);
      const categoryMatch = categoryMatches[category](conference.subject);
      const searchable = [
        conference.name,
        conference.fullName,
        conference.category,
        conference.subject,
        conference.priority,
        CONFERENCE_PRIORITY_LABELS[conference.priority],
        `CCF ${conference.ccfRank}`,
        conference.publisher,
        getConferenceRegionLabel(conference),
        ...conference.locations.flatMap((location) => [location.city, location.country, location.region, location.venue]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase();
      return priorityMatch && categoryMatch && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [category, conferences, priorities, query]);

  const dated = filtered.filter((conference) => conference.overallStart && conference.overallEnd && conference.status !== "cancelled");
  const tba = filtered.filter((conference) => !conference.overallStart || !conference.overallEnd || conference.status === "tba");

  const onSyncStateChange = (next: SyncStatusFile | SyncResult) => setSyncStatus(next);
  const onPriorityToggle = (value: PriorityFilter) => {
    setPriorities((current) => {
      if (current.includes(value)) return current.length === 1 ? current : current.filter((item) => item !== value);
      const selected = new Set([...current, value]);
      return (["甲", "乙", "丙"] as PriorityFilter[]).filter((item) => selected.has(item));
    });
  };

  return (
    <main className="site-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <Header year={year} availableYears={availableYears} onYearChange={setYear} syncStatus={syncStatus} onSyncStateChange={onSyncStateChange} staticMode={staticMode} />
      <div className="content-shell">
        {!staticMode && isStale(syncStatus.lastSuccessfulSyncAt) && !syncStatus.running ? (
          <div className="stale-banner" role="status">
            <span><i />会议数据超过 24 小时未同步</span>
            <span className="stale-note">建议同步后再规划行程</span>
          </div>
        ) : null}
        <Hero conferences={filtered} year={year} priorities={priorities} />
        <ConferenceFilters
          query={query}
          priorities={priorities}
          category={category}
          resultCount={filtered.length}
          onQueryChange={setQuery}
          onPriorityToggle={onPriorityToggle}
          onCategoryChange={setCategory}
        />
        <YearCalendar year={year} conferences={dated} onSelect={setSelected} />
        <TbaConferenceList conferences={tba} onSelect={setSelected} />
        <SyncStatus status={syncStatus} />
      </div>
      <ConferenceDrawer conference={selected} basePath={basePath} onClose={() => setSelected(null)} />
    </main>
  );
}
