import type { CSSProperties } from "react";
import type { ConferenceRecord } from "@/lib/conference-types";
import { formatLocation } from "@/lib/calendar-utils";
import { getConferenceGeoPoint, getConferenceRegionLabel } from "@/lib/location-utils";

const precisionLabel = {
  city: "城市坐标",
  country: "国家级定位",
  region: "大区级定位",
} as const;

export function LocationMap({ conference, basePath }: { conference: ConferenceRecord; basePath: string }) {
  const point = getConferenceGeoPoint(conference);
  const regionLabel = getConferenceRegionLabel(conference);
  const left = point ? Math.min(96, Math.max(4, ((point.longitude + 180) / 360) * 100)) : 50;
  const top = point ? Math.min(92, Math.max(8, ((90 - point.latitude) / 180) * 100)) : 50;
  const pinAlignment = left < 24 ? "pin-left" : left > 76 ? "pin-right" : "";
  // The map SVG lives in public/; GitHub Pages serves it under the basePath
  // subpath, so the URL is injected here instead of being hardcoded in CSS.
  const mapStyle = { "--world-map-src": `url("${basePath}/world-map.svg")` } as CSSProperties;

  return (
    <section className="location-visual" aria-labelledby="location-map-heading">
      <div className="location-visual-heading">
        <div><span>WHERE IN THE WORLD</span><h3 id="location-map-heading">举办地定位</h3></div>
        <em>{regionLabel || "地点待定"}</em>
      </div>
      <div
        className={`world-map${point ? " has-location" : ""}`}
        role="img"
        aria-label={point ? `${conference.name} 位于 ${point.label}，${precisionLabel[point.precision]}` : `${conference.name} 的举办地点尚未公布`}
      >
        <i className="world-map-geography" style={mapStyle} aria-hidden="true" />
        {point ? (
          <span className={`map-pin ${pinAlignment}`} style={{ left: `${left}%`, top: `${top}%` }} aria-hidden="true">
            <span>{point.label.split(",")[0]}</span>
          </span>
        ) : (
          <span className="map-tba">等待官方地点</span>
        )}
      </div>
      <div className="location-visual-caption">
        <strong>{formatLocation(conference)}</strong>
        <span>{point ? precisionLabel[point.precision] : "暂无可定位信息"}</span>
      </div>
    </section>
  );
}
