import type { ConferencePriority, ConferenceRecord } from "@/lib/conference-types";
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
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const visible = ranked.slice(0, 5).map(([country, count]) => ({
    country,
    label: countryLabels[country] || country,
    count,
    percentage: total ? Math.round((count / total) * 100) : 0,
  }));
  const otherCount = ranked.slice(5).reduce((sum, [, count]) => sum + count, 0);
  if (otherCount) visible.push({ country: "Other", label: "其他", count: otherCount, percentage: Math.round((otherCount / total) * 100) });
  return { total, countries: visible };
}

export function Hero({ conferences, year, priority }: { conferences: ConferenceRecord[]; year: number; priority: ConferencePriority }) {
  const officialDates = conferences.filter((conference) =>
    conference.overallStart &&
    conference.overallEnd &&
    !["tentative", "tba", "cancelled"].includes(conference.status) &&
    conference.sources.some((source) => source.supports.includes("overall_dates")),
  ).length;
  const tba = conferences.filter((conference) => !conference.overallStart).length;
  const distribution = getCountryDistribution(conferences);

  return (
    <section className="hero" id="top">
      <div className="hero-eyebrow"><span /> ATTEND · RECRUIT · CONNECT</div>
      <h1>看见今年，<br className="mobile-break" />每一场重要的计算机会议</h1>
      <p>按关注级别组织的会议时间、地点与 Workshop 日历</p>
      <div className="hero-stats" aria-label={`${year} 年会议数据概览`}>
        <div><strong>{priority}</strong><span>当前级别</span></div>
        <div><strong>{conferences.length}</strong><span>收录会议</span></div>
        <div><strong>{officialDates}</strong><span>官方日期</span></div>
        <div><strong>{tba}</strong><span>等待公布</span></div>
      </div>
      <div className="country-distribution" aria-label={`${priority}类会议举办国家分布`}>
        <div className="country-heading">
          <span>HOST COUNTRY MIX · {priority}类</span>
          <small>{distribution.total ? `${distribution.total} 场已公布主会场` : "主会场尚未公布"}</small>
        </div>
        {distribution.total ? (
          <>
            <div className="country-bar" aria-hidden="true">
              {distribution.countries.map((country, index) => <i key={country.country} data-country-index={index} style={{ flexGrow: country.count }} />)}
            </div>
            <div className="country-legend">
              {distribution.countries.map((country, index) => (
                <span key={country.country}><i data-country-index={index} /><strong>{country.label}</strong><em>{country.percentage}%</em></span>
              ))}
            </div>
          </>
        ) : <p>当前结果中还没有经过官方来源确认的举办国家。</p>}
      </div>
    </section>
  );
}
