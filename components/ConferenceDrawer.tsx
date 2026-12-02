"use client";

import { useEffect } from "react";
import { CONFERENCE_PRIORITY_LABELS, type ConferenceRecord, type ConferenceStatus } from "@/lib/conference-types";
import { formatLocation } from "@/lib/calendar-utils";
import { formatDateRange, formatTimestamp } from "@/lib/date-utils";
import { getConferenceRegionLabel } from "@/lib/location-utils";
import { LocationMap } from "./LocationMap";

const statusLabel: Record<ConferenceStatus, string> = {
  confirmed: "Officially Confirmed",
  partial: "Partially Confirmed",
  tentative: "Tentative",
  tba: "To Be Announced",
  postponed: "Postponed · Current dates official",
  cancelled: "Cancelled",
};

export function ConferenceDrawer({ conference, basePath, onClose }: { conference: ConferenceRecord | null; basePath: string; onClose: () => void }) {
  useEffect(() => {
    if (!conference) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", closeOnEscape);
    document.body.classList.add("drawer-open");
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.classList.remove("drawer-open");
    };
  }, [conference, onClose]);

  if (!conference) return null;
  const regionLabel = getConferenceRegionLabel(conference) || "地点待定";

  return (
    <div className="drawer-layer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <button className="drawer-backdrop" onClick={onClose} aria-label="关闭详情" type="button" />
      <aside className="drawer-panel">
        <div className="drawer-handle" />
        <button className="drawer-close" onClick={onClose} aria-label="关闭" type="button">×</button>
        <div className="drawer-topline"><span>{conference.subject}</span><em data-priority={conference.priority}>{CONFERENCE_PRIORITY_LABELS[conference.priority]}</em></div>
        <h2 id="drawer-title">{conference.name} <span>{conference.year}</span><small>{regionLabel}</small></h2>
        <p className="drawer-fullname">{conference.fullName}</p>
        <div className="drawer-summary">
          <div><span>DATE</span><strong>{formatDateRange(conference.overallStart, conference.overallEnd)}</strong></div>
          <div><span>LOCATION</span><strong>{formatLocation(conference)}</strong></div>
        </div>

        <LocationMap conference={conference} basePath={basePath} />

        <section className="drawer-section">
          <h3>Program breakdown</h3>
          {conference.events.length ? (
            <div className="program-list">
              {conference.events.map((event, index) => (
                <div key={`${event.type}-${event.start}-${index}`}>
                  <i data-event={event.type} />
                  <span><strong>{event.label}</strong><small>{formatDateRange(event.start, event.end, "en-US")}</small></span>
                </div>
              ))}
            </div>
          ) : (
            <div className="detail-empty">Workshop schedule not announced</div>
          )}
        </section>

        <section className="drawer-section detail-facts">
          <div><span>Status</span><strong data-status={conference.status}>{statusLabel[conference.status]}</strong></div>
          <div><span>Last verified</span><strong>{formatTimestamp(conference.lastVerifiedAt)}</strong></div>
          <div><span>CCF classification</span><strong>CCF {conference.ccfRank}</strong></div>
          <div><span>Publisher</span><strong>{conference.publisher}</strong></div>
        </section>

        <section className="drawer-section">
          <h3>Official Sources</h3>
          {conference.sources.length ? <div className="source-list">
            {conference.sources.map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                <span><strong>{source.label}</strong><small>{new URL(source.url).hostname}</small></span><i>↗</i>
              </a>
            ))}
          </div> : <div className="detail-empty">Official source not configured yet</div>}
        </section>

        <section className="drawer-section">
          <h3>Catalog reference</h3>
          <div className="source-list">
            <a href={conference.catalogUrl} target="_blank" rel="noreferrer">
              <span><strong>CCF catalog metadata</strong><small>索引参考，不作为日期确认来源</small></span><i>↗</i>
            </a>
          </div>
        </section>
        {conference.notes ? <p className="drawer-note"><span>NOTE</span>{conference.notes}</p> : null}
      </aside>
    </div>
  );
}
