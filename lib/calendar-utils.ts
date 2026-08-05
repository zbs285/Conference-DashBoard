import type { ConferenceEventType, ConferenceRecord } from "./conference-types";
import { toDateKey } from "./date-utils";

export interface CalendarDay {
  date: Date;
  key: string;
  inMonth: boolean;
}

export function getMonthGrid(year: number, month: number): CalendarDay[] {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  const last = new Date(year, month + 1, 0);
  const cellCount = Math.ceil((first.getDay() + last.getDate()) / 7) * 7;
  return Array.from({ length: cellCount }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return { date, key: toDateKey(date), inMonth: date.getMonth() === month };
  });
}

export function conferenceCoversDate(conference: ConferenceRecord, dateKey: string): boolean {
  return Boolean(conference.overallStart && conference.overallEnd && dateKey >= conference.overallStart && dateKey <= conference.overallEnd);
}

export function getConferenceLanes(conferences: ConferenceRecord[], days: CalendarDay[]): Map<string, number> {
  const ranges = conferences
    .map((conference) => {
      const covered = days
        .map((day, index) => ({ day, index }))
        .filter(({ day }) => day.inMonth && conferenceCoversDate(conference, day.key));

      return covered.length
        ? { conference, start: covered[0].index, end: covered[covered.length - 1].index }
        : null;
    })
    .filter((range): range is { conference: ConferenceRecord; start: number; end: number } => Boolean(range))
    .sort((a, b) => a.start - b.start || b.end - a.end || a.conference.name.localeCompare(b.conference.name));

  const laneEnds: number[] = [];
  const lanes = new Map<string, number>();

  for (const range of ranges) {
    let lane = laneEnds.findIndex((end) => end < range.start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = range.end;
    lanes.set(range.conference.id, lane);
  }

  return lanes;
}

export function eventTypesForDate(conference: ConferenceRecord, dateKey: string): ConferenceEventType[] {
  return conference.events
    .filter((event) => event.start && event.end && dateKey >= event.start && dateKey <= event.end)
    .map((event) => event.type);
}

export function formatLocation(conference: ConferenceRecord): string {
  if (!conference.locations.length) return "Location TBA";
  return conference.locations
    .map((location) => [location.city, location.country, location.region].filter(Boolean).join(", "))
    .filter(Boolean)
    .join(" · ") || "Location TBA";
}

export function getConferencePhase(conference: ConferenceRecord, today = new Date()): "past" | "ongoing" | "upcoming" | "unknown" {
  if (!conference.overallStart || !conference.overallEnd) return "unknown";
  const now = toDateKey(today);
  if (now < conference.overallStart) return "upcoming";
  if (now > conference.overallEnd) return "past";
  return "ongoing";
}

export function getOverlaps(conferences: ConferenceRecord[]): Array<{ a: ConferenceRecord; b: ConferenceRecord; start: string; end: string }> {
  const dated = conferences.filter((conference) => conference.overallStart && conference.overallEnd);
  const overlaps: Array<{ a: ConferenceRecord; b: ConferenceRecord; start: string; end: string }> = [];
  for (let i = 0; i < dated.length; i += 1) {
    for (let j = i + 1; j < dated.length; j += 1) {
      const a = dated[i];
      const b = dated[j];
      const start = a.overallStart! > b.overallStart! ? a.overallStart! : b.overallStart!;
      const end = a.overallEnd! < b.overallEnd! ? a.overallEnd! : b.overallEnd!;
      if (start <= end) overlaps.push({ a, b, start, end });
    }
  }
  return overlaps;
}

export function segmentEdges(conference: ConferenceRecord, day: CalendarDay, index: number, monthDays: CalendarDay[]): { starts: boolean; ends: boolean } {
  const previous = monthDays[index - 1];
  const next = monthDays[index + 1];
  const starts = index % 7 === 0 || !previous || !previous.inMonth || !conferenceCoversDate(conference, previous.key);
  const ends = index % 7 === 6 || !next || !next.inMonth || !conferenceCoversDate(conference, next.key);
  return { starts, ends };
}
