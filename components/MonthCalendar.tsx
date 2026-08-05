import type { ConferenceRecord } from "@/lib/conference-types";
import { conferenceCoversDate, getConferenceLanes, getMonthGrid } from "@/lib/calendar-utils";
import { toDateKey } from "@/lib/date-utils";
import { ConferenceEvent } from "./ConferenceEvent";

const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const monthNamesZh = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

export function MonthCalendar({ year, month, conferences, onSelect }: { year: number; month: number; conferences: ConferenceRecord[]; onSelect: (conference: ConferenceRecord) => void }) {
  const days = getMonthGrid(year, month);
  const today = toDateKey(new Date());
  const monthStart = toDateKey(new Date(year, month, 1));
  const monthEnd = toDateKey(new Date(year, month + 1, 0));
  const monthly = conferences.filter((conference) => conference.overallStart && conference.overallEnd && conference.overallStart <= monthEnd && conference.overallEnd >= monthStart);
  const lanes = getConferenceLanes(monthly, days);

  return (
    <article className="month-card">
      <header className="month-header">
        <div><span>{monthNames[month]}</span><h3>{monthNamesZh[month]}</h3></div>
        <div className="month-meta">{monthly.length ? `${monthly.length} 场` : "—"}</div>
      </header>
      <div className="weekday-grid" aria-hidden="true">{weekdays.map((day) => <span key={day}>{day}</span>)}</div>
      <div className="days-grid">
        {days.map((day, index) => {
          const events = day.inMonth
            ? monthly
              .filter((conference) => conferenceCoversDate(conference, day.key))
              .sort((a, b) => (lanes.get(a.id) ?? 0) - (lanes.get(b.id) ?? 0) || a.name.localeCompare(b.name))
            : [];
          return (
            <div className={`day-cell${day.inMonth ? "" : " outside"}${day.key === today ? " today" : ""}`} key={day.key}>
              <time dateTime={day.key}>{day.date.getDate()}</time>
              <div className="day-events">
                {events.map((conference) => <ConferenceEvent key={conference.id} conference={conference} day={day} index={index} lane={lanes.get(conference.id) ?? 0} monthDays={days} onSelect={onSelect} />)}
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
