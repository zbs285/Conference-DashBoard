import type { CalendarDay } from "@/lib/calendar-utils";
import { eventTypesForDate, formatLocation, getConferencePhase, segmentEdges } from "@/lib/calendar-utils";
import type { ConferenceEventType, ConferenceRecord } from "@/lib/conference-types";
import { daysFromToday, formatDateRange } from "@/lib/date-utils";

const categorySlug: Record<ConferenceRecord["category"], string> = {
  "General AI / Machine Learning": "general",
  "NLP / LLM": "nlp",
  "Speech / Audio AI": "speech",
  "Computer Vision / Graphics / Multimedia": "vision",
  "Search / Recommendation / Data Mining": "search",
  "Robotics / Embodied AI": "robotics",
  Other: "other",
};

const priority: ConferenceEventType[] = ["main", "workshop", "tutorial", "expo", "industry", "career", "other"];

export function ConferenceEvent({ conference, day, index, lane, monthDays, onSelect }: { conference: ConferenceRecord; day: CalendarDay; index: number; lane: number; monthDays: CalendarDay[]; onSelect: (conference: ConferenceRecord) => void }) {
  const types = eventTypesForDate(conference, day.key);
  const dominantType = priority.find((type) => types.includes(type)) || "other";
  const edges = segmentEdges(conference, day, index, monthDays);
  const phase = getConferencePhase(conference);
  const remaining = conference.overallStart ? daysFromToday(conference.overallStart) : null;
  const tooltip = `${conference.name} · ${formatLocation(conference)} · ${formatDateRange(conference.overallStart, conference.overallEnd)}`;

  return (
    <button
      type="button"
      className={`event-chip ${edges.starts ? "segment-start" : ""} ${edges.ends ? "segment-end" : ""} ${phase}`}
      data-category={categorySlug[conference.category]}
      data-event={dominantType}
      style={{ gridRow: lane + 1 }}
      onClick={() => onSelect(conference)}
      title={tooltip}
      aria-label={`查看 ${tooltip}`}
    >
      {dominantType === "workshop" ? <i className="workshop-dot" /> : null}
      <span>{edges.starts ? conference.name : ""}</span>
      {edges.starts && phase === "ongoing" ? <b>NOW</b> : null}
      {edges.starts && phase === "upcoming" && remaining !== null && remaining <= 30 && remaining >= 0 ? <b>{remaining}d</b> : null}
    </button>
  );
}
