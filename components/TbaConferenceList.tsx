import type { ConferenceRecord } from "@/lib/conference-types";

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
            <span><strong>{conference.name} {conference.year}</strong><small>{conference.fullName}</small></span>
            <em>{conference.tier === "core" ? "核心" : "更多"}</em><i aria-hidden="true">↗</i>
          </button>
        ))}
      </div>
    </section>
  );
}
