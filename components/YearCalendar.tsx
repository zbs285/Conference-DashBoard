import type { ConferenceRecord } from "@/lib/conference-types";
import { getConferenceLanes } from "@/lib/calendar-utils";
import { MonthCalendar } from "./MonthCalendar";

export function YearCalendar({ year, conferences, onSelect }: { year: number; conferences: ConferenceRecord[]; onSelect: (conference: ConferenceRecord) => void }) {
  const lanes = getConferenceLanes(conferences);
  return (
    <section className="calendar-section" aria-labelledby="calendar-heading">
      <div className="section-heading">
        <div><span className="section-kicker">YEAR AT A GLANCE</span><h2 id="calendar-heading">{year} 年度日历</h2></div>
        <p>日期按会议举办地展示 · Sun–Sat</p>
      </div>
      {conferences.length ? (
        <div className="year-grid">
          {Array.from({ length: 12 }, (_, month) => <MonthCalendar key={month} year={year} month={month} conferences={conferences} lanes={lanes} onSelect={onSelect} />)}
        </div>
      ) : (
        <div className="empty-calendar"><span>⌕</span><h3>没有匹配的已公布会议</h3><p>调整搜索或筛选条件，或查看下方 TBA 列表。</p></div>
      )}
      <div className="calendar-legend" aria-label="日历图例">
        <span><i className="legend-main" />Main Conference</span>
        <span><i className="legend-workshop" />Workshop</span>
        <span><i className="legend-light" />Tutorial / Expo</span>
        <span><i className="legend-today" />今天</span>
      </div>
    </section>
  );
}
