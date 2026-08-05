import type { CalendarDay } from "@/lib/calendar-utils";
import { eventTypesForDate, formatLocation, getConferencePhase, segmentEdges } from "@/lib/calendar-utils";
import type { ConferenceEventType, ConferenceRecord } from "@/lib/conference-types";
import { daysFromToday, formatDateRange } from "@/lib/date-utils";
import { getConferenceRegionLabel } from "@/lib/location-utils";

const categorySlug: Record<ConferenceRecord["category"], string> = {
  "General AI / Machine Learning": "general",
  "NLP / LLM": "nlp",
  "Speech / Audio AI": "speech",
  "Computer Vision / Graphics / Multimedia": "vision",
  "Search / Recommendation / Data Mining": "search",
  "Robotics / Embodied AI": "robotics",
  Other: "other",
};

const subjectSlug: Record<string, string> = {
  "计算机体系结构/并行与分布计算/存储系统": "systems",
  计算机网络: "network",
  网络与信息安全: "security",
  "软件工程/系统软件/程序设计语言": "software",
  计算机科学理论: "theory",
  人机交互与普适计算: "human",
  "交叉/综合/新兴": "cross",
};

const priority: ConferenceEventType[] = ["main", "workshop", "tutorial", "expo", "industry", "career", "other"];

export function ConferenceEvent({ conference, day, index, lane, monthDays, onSelect }: { conference: ConferenceRecord; day: CalendarDay; index: number; lane: number; monthDays: CalendarDay[]; onSelect: (conference: ConferenceRecord) => void }) {
  const types = eventTypesForDate(conference, day.key);
  const dominantType = priority.find((type) => types.includes(type)) || "other";
  const edges = segmentEdges(conference, day, index, monthDays);
  const lastDayOfMonth = new Date(day.date.getFullYear(), day.date.getMonth() + 1, 0).getDate();
  const continuesFromPreviousMonth = edges.starts && day.date.getDate() === 1 && Boolean(conference.overallStart && conference.overallStart < day.key);
  const continuesIntoNextMonth = edges.ends && day.date.getDate() === lastDayOfMonth && Boolean(conference.overallEnd && conference.overallEnd > day.key);
  const phase = getConferencePhase(conference);
  const regionLabel = getConferenceRegionLabel(conference) || "地点待定";
  const colorSlug = conference.category === "Other" ? subjectSlug[conference.subject] || "other" : categorySlug[conference.category];
  const remaining = conference.overallStart ? daysFromToday(conference.overallStart) : null;
  const continuationLabel = [continuesFromPreviousMonth ? "从上月延续" : null, continuesIntoNextMonth ? "延续至下月" : null].filter(Boolean).join(" · ");
  const tooltip = `${conference.name} · ${formatLocation(conference)} · ${formatDateRange(conference.overallStart, conference.overallEnd)}${continuationLabel ? ` · ${continuationLabel}` : ""}`;

  return (
    <button
      type="button"
      className={`event-chip ${edges.starts ? "segment-start" : ""} ${edges.ends ? "segment-end" : ""} ${continuesFromPreviousMonth ? "continues-in" : ""} ${continuesIntoNextMonth ? "continues-out" : ""} ${phase}`}
      data-category={colorSlug}
      data-event={dominantType}
      style={{ gridRow: lane + 1 }}
      onClick={() => onSelect(conference)}
      title={tooltip}
      aria-label={`查看 ${tooltip}`}
    >
      {continuesFromPreviousMonth ? <i className="continuation-mark" aria-hidden="true">↳</i> : null}
      {dominantType === "workshop" ? <i className="workshop-dot" /> : null}
      <span>{edges.starts ? `${conference.name} · ${regionLabel}` : ""}</span>
      {edges.starts && phase === "ongoing" ? <b>NOW</b> : null}
      {edges.starts && phase === "upcoming" && remaining !== null && remaining <= 30 && remaining >= 0 ? <b>{remaining}d</b> : null}
      {continuesIntoNextMonth ? <i className="continuation-mark continuation-out" aria-hidden="true">→</i> : null}
    </button>
  );
}
