import type { ConferenceRecord } from "@/lib/conference-types";
import { getConferenceRegionLabel } from "@/lib/location-utils";

const priorityLabel = { 甲: "重点", 乙: "关注", 丙: "扩展" } as const;

export function TbaConferenceList({ conferences, onSelect }: { conferences: ConferenceRecord[]; onSelect: (conference: ConferenceRecord) => void }) {
  if (!conferences.length) return null;
  return (
    <section className="tba-section" aria-labelledby="tba-heading">
      <div className="section-heading">
        <div><span className="section-kicker">WAITING FOR OFFICIAL INFO</span><h2 id="tba-heading">日期待公布</h2></div>
        <p>不按往年规律推算 · 仅等待官方来源</p>
      </div>
      <div className="tba-grid">
        {conferences.map((conference) => (
          <button className="tba-card" key={conference.id} onClick={() => onSelect(conference)} type="button">
            <span className="tba-monogram">{conference.name.slice(0, 2)}</span>
            <span><strong>{conference.name} {conference.year}<span>{getConferenceRegionLabel(conference) || "地点待定"}</span></strong><small>{conference.fullName}</small></span>
            <em data-priority={conference.priority}>{conference.priority} · {priorityLabel[conference.priority]}</em><i aria-hidden="true">↗</i>
          </button>
        ))}
      </div>
    </section>
  );
}
