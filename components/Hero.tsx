import type { ConferenceRecord } from "@/lib/conference-types";
import { getOverlaps } from "@/lib/calendar-utils";

export function Hero({ conferences, year }: { conferences: ConferenceRecord[]; year: number }) {
  const confirmed = conferences.filter((conference) => conference.status === "confirmed").length;
  const tba = conferences.filter((conference) => !conference.overallStart).length;
  const overlaps = getOverlaps(conferences.filter((conference) => conference.tier === "core")).length;

  return (
    <section className="hero" id="top">
      <div className="hero-eyebrow"><span /> ATTEND · RECRUIT · CONNECT</div>
      <h1>看见今年，<br className="mobile-break" />每一场重要的 AI 顶会</h1>
      <p>面向参会招聘的 AI 会议时间、地点与 Workshop 日历</p>
      <div className="hero-stats" aria-label={`${year} 年会议数据概览`}>
        <div><strong>{conferences.length}</strong><span>收录会议</span></div>
        <div><strong>{confirmed}</strong><span>官方确认</span></div>
        <div><strong>{overlaps}</strong><span>时间重叠</span></div>
        <div><strong>{tba}</strong><span>等待公布</span></div>
      </div>
    </section>
  );
}
