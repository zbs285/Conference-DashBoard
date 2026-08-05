import type { ConferencePriority, ConferenceRecord } from "@/lib/conference-types";
import { getOverlaps } from "@/lib/calendar-utils";

export function Hero({ conferences, year, priority }: { conferences: ConferenceRecord[]; year: number; priority: ConferencePriority }) {
  const confirmed = conferences.filter((conference) => conference.status === "confirmed").length;
  const tba = conferences.filter((conference) => !conference.overallStart).length;
  const overlaps = getOverlaps(conferences).length;

  return (
    <section className="hero" id="top">
      <div className="hero-eyebrow"><span /> ATTEND · RECRUIT · CONNECT</div>
      <h1>看见今年，<br className="mobile-break" />每一场重要的计算机会议</h1>
      <p>按关注级别组织的会议时间、地点与 Workshop 日历</p>
      <div className="hero-stats" aria-label={`${year} 年会议数据概览`}>
        <div><strong>{priority}</strong><span>当前级别</span></div>
        <div><strong>{conferences.length}</strong><span>收录会议</span></div>
        <div><strong>{confirmed}</strong><span>官方确认</span></div>
        <div><strong>{overlaps}</strong><span>时间重叠</span></div>
        <div><strong>{tba}</strong><span>等待公布</span></div>
      </div>
    </section>
  );
}
