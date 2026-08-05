import { CONFERENCE_PRIORITY_LABELS, type ConferencePriority, type ConferenceRecord } from "@/lib/conference-types";
import { getPrimaryLocation } from "@/lib/location-utils";

const countryLabels: Record<string, string> = {
  Australia: "澳大利亚",
  Austria: "奥地利",
  Brazil: "巴西",
  Canada: "加拿大",
  China: "中国",
  France: "法国",
  Germany: "德国",
  Hungary: "匈牙利",
  India: "印度",
  Ireland: "爱尔兰",
  Italy: "意大利",
  Morocco: "摩洛哥",
  Netherlands: "荷兰",
  Portugal: "葡萄牙",
  Singapore: "新加坡",
  "South Korea": "韩国",
  Sweden: "瑞典",
  "United Arab Emirates": "阿联酋",
  "United States": "美国",
};

function getCountryDistribution(conferences: ConferenceRecord[]) {
  const counts = new Map<string, number>();
  for (const conference of conferences) {
    const country = getPrimaryLocation(conference)?.country;
    if (country) counts.set(country, (counts.get(country) || 0) + 1);
  }
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  const countries = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([country, count]) => ({
    country,
    label: countryLabels[country] || country,
    count,
  }));
  return { total, countries, unknown: conferences.length - total };
}

export function Hero({ conferences, year, priorities }: { conferences: ConferenceRecord[]; year: number; priorities: ConferencePriority[] }) {
  const officialDates = conferences.filter((conference) =>
    conference.overallStart &&
    conference.overallEnd &&
    !["tentative", "tba", "cancelled"].includes(conference.status) &&
    conference.sources.some((source) => source.supports.includes("overall_dates")),
  ).length;
  const tba = conferences.filter((conference) => !conference.overallStart).length;
  const distribution = getCountryDistribution(conferences);
  const priorityLabel = priorities.map((value) => CONFERENCE_PRIORITY_LABELS[value]).join(" + ");
  const priorityShortLabel = priorities.map((value) => CONFERENCE_PRIORITY_LABELS[value][0]).join("+");

  return (
    <section className="hero" id="top">
      <div className="hero-eyebrow"><span /> ATTEND · RECRUIT · CONNECT</div>
      <h1>看见今年，<br className="mobile-break" />每一场重要的计算机会议</h1>
      <p>按关注级别组织的会议时间、地点与 Workshop 日历</p>
      <div className="hero-stats" aria-label={`${year} 年会议数据概览`}>
        <div><strong>{priorityShortLabel}</strong><span>当前级别</span></div>
        <div><strong>{conferences.length}</strong><span>收录会议</span></div>
        <div><strong>{officialDates}</strong><span>官方日期</span></div>
        <div><strong>{tba}</strong><span>等待公布</span></div>
      </div>
      <div className="country-distribution" aria-label={`${priorityLabel}会议举办国家数量`}>
        <div className="country-heading">
          <span>HOST COUNTRY COUNTS · {priorityLabel}</span>
          <small>{distribution.total} 场已公布主会场 · {distribution.unknown} 场地点待定</small>
        </div>
        <div className="country-list">
          {distribution.countries.map((country, index) => (
            <span key={country.country}><i data-country-index={index % 6} /><strong>{country.label}</strong><em>{country.count} 场</em></span>
          ))}
          {distribution.unknown ? <span className="country-unknown"><i /><strong>地点待定</strong><em>{distribution.unknown} 场</em></span> : null}
        </div>
      </div>
    </section>
  );
}
