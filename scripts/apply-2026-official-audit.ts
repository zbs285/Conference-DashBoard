import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ConferenceEvent, ConferenceLocation, ConferenceRecord, ConferenceSource } from "@/lib/conference-types";

interface AuditSnapshot {
  start: string;
  end: string;
  city?: string;
  country?: string;
  region?: string;
  venue?: string;
  url: string;
  sourceType?: ConferenceSource["type"];
  events?: ConferenceEvent[];
  notes?: string | null;
}

const event = (type: ConferenceEvent["type"], start: string, end: string, label?: string): ConferenceEvent => ({
  type,
  label: label || (type === "main" ? "Main Conference" : type === "workshop" ? "Workshops" : type === "tutorial" ? "Tutorials" : type),
  start,
  end,
});

const main = (start: string, end: string): ConferenceEvent[] => [event("main", start, end)];

// Every entry below was checked against an official conference, association,
// society, or program page on 2026-08-05. This migration corrects the seed data;
// ongoing refreshes use config/conference-sources.ts.
const AUDIT: Record<string, AuditSnapshot> = {
  aamas: { start: "2026-05-25", end: "2026-05-29", city: "Paphos", country: "Cyprus", url: "https://www.ifaamas.org/previousaamas.html", sourceType: "official_organization", events: main("2026-05-25", "2026-05-29") },
  accv: { start: "2026-12-14", end: "2026-12-18", city: "Osaka", country: "Japan", url: "https://accv2026.org/", events: [event("workshop", "2026-12-14", "2026-12-15"), event("tutorial", "2026-12-14", "2026-12-15"), event("main", "2026-12-16", "2026-12-18")] },
  "usenix-atc": { start: "2026-11-15", end: "2026-11-18", city: "Shatin", country: "China", region: "Hong Kong", venue: "Hyatt Hotel", url: "https://sigops.org/s/conferences/atc/2026/", events: main("2026-11-15", "2026-11-18") },
  acml: { start: "2026-12-01", end: "2026-12-04", url: "https://www.acml-conf.org/2026/", events: [event("tutorial", "2026-12-01", "2026-12-01"), event("workshop", "2026-12-01", "2026-12-01")], notes: "Main-conference dates and location have not yet been separated from the official overall dates." },
  alt: { start: "2026-02-23", end: "2026-02-26", city: "Toronto", country: "Canada", url: "https://algorithmiclearningtheory.org/alt2026/", events: main("2026-02-23", "2026-02-26") },
  ase: { start: "2026-10-12", end: "2026-10-16", city: "Munich", country: "Germany", venue: "Holiday Inn Munich – City Center", url: "https://conf.researchr.org/home/ase-2026", events: main("2026-10-12", "2026-10-16") },
  asplos: { start: "2026-03-22", end: "2026-03-26", city: "Pittsburgh", country: "United States", region: "Pennsylvania", url: "https://www.asplos-conference.org/asplos2026/", events: [event("workshop", "2026-03-22", "2026-03-23"), event("tutorial", "2026-03-22", "2026-03-23"), event("main", "2026-03-24", "2026-03-26")] },
  bmvc: { start: "2026-11-23", end: "2026-11-26", city: "Lancaster", country: "United Kingdom", url: "https://www.bmva.org/bmvc.html", sourceType: "official_organization", events: main("2026-11-23", "2026-11-26") },
  cav: { start: "2026-07-26", end: "2026-07-29", city: "Lisbon", country: "Portugal", url: "https://conferences.i-cav.org/2026/", events: main("2026-07-26", "2026-07-29") },
  ccs: { start: "2026-11-15", end: "2026-11-19", city: "The Hague", country: "Netherlands", url: "https://www.sigsac.org/ccs/CCS2026/", events: main("2026-11-15", "2026-11-19") },
  chi: { start: "2026-04-13", end: "2026-04-17", city: "Barcelona", country: "Spain", venue: "Centre de Convencions Internacional de Barcelona", url: "https://chi2026.acm.org/", events: main("2026-04-13", "2026-04-17") },
  conll: { start: "2026-07-03", end: "2026-07-04", city: "San Diego", country: "United States", region: "California", url: "https://www.conll.org/2026", events: main("2026-07-03", "2026-07-04") },
  crypto: { start: "2026-08-17", end: "2026-08-20", city: "Santa Barbara", country: "United States", region: "California", url: "https://www.iacr.org/meetings/crypto/", sourceType: "official_organization", events: main("2026-08-17", "2026-08-20") },
  cscw: { start: "2026-10-10", end: "2026-10-14", city: "Salt Lake City", country: "United States", region: "Utah", url: "https://cscw.acm.org/2026/", events: [event("workshop", "2026-10-10", "2026-10-11"), event("main", "2026-10-12", "2026-10-14")] },
  dac: { start: "2026-07-26", end: "2026-07-29", city: "Long Beach", country: "United States", region: "California", venue: "Long Beach Convention Center", url: "https://dac.com/", events: main("2026-07-26", "2026-07-29") },
  dai: { start: "2026-11-29", end: "2026-12-02", city: "Hong Kong", country: "China", url: "https://www.adai.ai/dai/2026/", events: main("2026-11-29", "2026-12-02") },
  eurocrypt: { start: "2026-05-10", end: "2026-05-14", city: "Rome", country: "Italy", url: "https://www.iacr.org/meetings/eurocrypt/", sourceType: "official_organization", events: main("2026-05-10", "2026-05-14") },
  eurosys: { start: "2026-04-27", end: "2026-04-30", city: "Edinburgh", country: "United Kingdom", url: "https://2026.eurosys.org/", events: [event("workshop", "2026-04-27", "2026-04-27"), event("main", "2026-04-28", "2026-04-30")] },
  fast: { start: "2026-02-24", end: "2026-02-26", city: "Santa Clara", country: "United States", region: "California", venue: "Hyatt Regency Santa Clara", url: "https://www.usenix.org/conference/fast26", events: main("2026-02-24", "2026-02-26") },
  fg: { start: "2026-05-25", end: "2026-05-29", city: "Kyoto", country: "Japan", venue: "Kyoto Research Park", url: "https://fg2026.ieee-biometrics.org/", events: main("2026-05-25", "2026-05-29") },
  focs: { start: "2026-11-08", end: "2026-11-11", city: "New York City", country: "United States", region: "New York", url: "https://focs.computer.org/2026/", events: main("2026-11-08", "2026-11-11") },
  fm: { start: "2026-05-20", end: "2026-05-22", city: "Tokyo", country: "Japan", url: "https://conf.researchr.org/home/fm-2026", events: main("2026-05-20", "2026-05-22") },
  fse: { start: "2026-07-05", end: "2026-07-09", city: "Montreal", country: "Canada", venue: "Concordia University SGW Campus", url: "https://conf.researchr.org/home/fse-2026", events: main("2026-07-05", "2026-07-09") },
  gecco: { start: "2026-07-13", end: "2026-07-17", city: "San Antonio de Belén", country: "Costa Rica", region: "San José", url: "https://gecco-2026.sigevo.org/HomePage", events: main("2026-07-13", "2026-07-17") },
  hpca: { start: "2026-01-31", end: "2026-02-04", city: "Sydney", country: "Australia", venue: "ICC Sydney", url: "https://2026.hpca-conf.org/", events: main("2026-01-31", "2026-02-04") },
  hpdc: { start: "2026-07-13", end: "2026-07-16", city: "Cleveland", country: "United States", region: "Ohio", venue: "Linsalata Alumni Center", url: "https://hpdc.sci.utah.edu/2026/", events: main("2026-07-13", "2026-07-16") },
  icann: { start: "2026-09-14", end: "2026-09-17", city: "Padua", country: "Italy", venue: "University of Padua Conference Center", url: "https://e-nns.org/icann2026/", events: main("2026-09-14", "2026-09-17") },
  icdar: { start: "2026-08-30", end: "2026-09-04", city: "Vienna", country: "Austria", venue: "TU Wien Campus Gußhaus", url: "https://icdar2026.org/", events: [event("tutorial", "2026-08-30", "2026-08-30"), event("main", "2026-08-31", "2026-09-02"), event("workshop", "2026-09-03", "2026-09-04")] },
  iconip: { start: "2026-11-23", end: "2026-11-27", city: "Melbourne", country: "Australia", venue: "Melbourne Convention and Exhibition Centre", url: "https://www.iconip2026.org/", events: main("2026-11-23", "2026-11-27") },
  icpr: { start: "2026-08-17", end: "2026-08-22", city: "Lyon", country: "France", url: "https://icpr2026.org/", events: [event("main", "2026-08-17", "2026-08-20"), event("tutorial", "2026-08-21", "2026-08-21"), event("workshop", "2026-08-21", "2026-08-22")] },
  icse: { start: "2026-04-12", end: "2026-04-18", city: "Rio de Janeiro", country: "Brazil", venue: "Windsor Convention Center and Hotels", url: "https://conf.researchr.org/home/icse-2026", events: [event("main", "2026-04-15", "2026-04-17"), event("workshop", "2026-04-12", "2026-04-18")], notes: "The official program spans April 12–18; core conference days are April 15–17. Workshop activities occur across the conference week." },
  ictai: { start: "2026-11-02", end: "2026-11-04", city: "Boca Raton", country: "United States", region: "Florida", url: "https://ictai.computer.org/2026/", events: main("2026-11-02", "2026-11-04") },
  "ieee-cec": { start: "2026-06-21", end: "2026-06-26", city: "Maastricht", country: "Netherlands", venue: "MECC Maastricht", url: "https://attend.ieee.org/wcci-2026/", events: main("2026-06-21", "2026-06-26"), notes: "IEEE CEC 2026 is held as part of IEEE WCCI 2026." },
  ijcb: { start: "2026-09-01", end: "2026-09-04", city: "Rome", country: "Italy", url: "https://ieee-biometrics.org/conferences/flagship/ijcb/", sourceType: "official_organization", events: main("2026-09-01", "2026-09-04") },
  ijcnn: { start: "2026-06-21", end: "2026-06-26", city: "Maastricht", country: "Netherlands", venue: "MECC Maastricht", url: "https://www.inns.org/ijcnn-home", sourceType: "official_organization", events: main("2026-06-21", "2026-06-26"), notes: "IJCNN 2026 is held as part of IEEE WCCI 2026." },
  infocom: { start: "2026-05-18", end: "2026-05-21", city: "Tokyo", country: "Japan", url: "https://infocom2026.ieee-infocom.org/", events: main("2026-05-18", "2026-05-21") },
  isca: { start: "2026-06-27", end: "2026-07-01", city: "Raleigh", country: "United States", region: "North Carolina", venue: "Raleigh Convention Center", url: "https://www.iscaconf.org/isca2026/", events: [event("workshop", "2026-06-27", "2026-06-28"), event("tutorial", "2026-06-27", "2026-06-28"), event("main", "2026-06-29", "2026-07-01")] },
  issta: { start: "2026-10-03", end: "2026-10-09", city: "Oakland", country: "United States", region: "California", url: "https://conf.researchr.org/home/issta-2026", events: [event("main", "2026-10-07", "2026-10-09"), event("other", "2026-10-03", "2026-10-09", "SPLASH/ISSTA Activities")], notes: "ISSTA main conference is October 7–9 within the October 3–9 SPLASH/ISSTA program." },
  ksem: { start: "2026-07-17", end: "2026-07-19", city: "Beijing", country: "China", url: "https://ksem2026.rosc.org.cn/", events: main("2026-07-17", "2026-07-19") },
  lics: { start: "2026-07-20", end: "2026-07-23", city: "Lisbon", country: "Portugal", url: "https://lics.siglog.org/lics26/", events: main("2026-07-20", "2026-07-23") },
  micro: { start: "2026-10-31", end: "2026-11-04", city: "Athens", country: "Greece", venue: "InterContinental Athenaeum Athens", url: "https://microarch.org/micro59/", events: main("2026-10-31", "2026-11-04") },
  mobicom: { start: "2026-10-26", end: "2026-10-30", city: "Austin", country: "United States", region: "Texas", url: "https://sigmobile.org/mobicom/2026/", events: main("2026-10-26", "2026-10-30") },
  ndss: { start: "2026-02-23", end: "2026-02-27", city: "San Diego", country: "United States", region: "California", venue: "Wyndham San Diego Bayside", url: "https://www.ndss-symposium.org/ndss2026/", events: [event("workshop", "2026-02-23", "2026-02-23"), event("main", "2026-02-24", "2026-02-26"), event("workshop", "2026-02-27", "2026-02-27")] },
  nlpcc: { start: "2026-11-03", end: "2026-11-05", city: "Macau", country: "China", url: "https://tcci.ccf.org.cn/conference/2026/", events: main("2026-11-03", "2026-11-05") },
  nsdi: { start: "2026-05-04", end: "2026-05-06", city: "Renton", country: "United States", region: "Washington", url: "https://www.usenix.org/conference/nsdi26", events: main("2026-05-04", "2026-05-06") },
  oopsla: { start: "2026-10-03", end: "2026-10-09", city: "Oakland", country: "United States", region: "California", url: "https://conf.researchr.org/home/splash-2026", events: [event("main", "2026-10-05", "2026-10-07"), event("other", "2026-10-03", "2026-10-09", "SPLASH Activities")], notes: "OOPSLA main program is October 5–7 within SPLASH 2026, October 3–9." },
  osdi: { start: "2026-07-13", end: "2026-07-15", city: "Seattle", country: "United States", region: "Washington", venue: "The Westin Seattle", url: "https://www.usenix.org/conference/osdi26", events: main("2026-07-13", "2026-07-15") },
  pldi: { start: "2026-06-15", end: "2026-06-19", city: "Boulder", country: "United States", region: "Colorado", venue: "Limelight Boulder", url: "https://pldi26.sigplan.org/", events: [event("workshop", "2026-06-15", "2026-06-16"), event("tutorial", "2026-06-15", "2026-06-16"), event("main", "2026-06-17", "2026-06-19")] },
  popl: { start: "2026-01-11", end: "2026-01-17", city: "Rennes", country: "France", url: "https://popl26.sigplan.org/", events: main("2026-01-11", "2026-01-17") },
  ppopp: { start: "2026-01-31", end: "2026-02-04", city: "Sydney", country: "Australia", venue: "ICC Sydney", url: "https://ppopp26.sigplan.org/", events: main("2026-01-31", "2026-02-04") },
  pricai: { start: "2026-11-17", end: "2026-11-20", city: "Guangzhou", country: "China", url: "https://2026.pricai.org/", events: main("2026-11-17", "2026-11-20") },
  rtss: { start: "2026-12-08", end: "2026-12-11", city: "Yokohama", country: "Japan", url: "https://2026.rtss.org/", events: [event("other", "2026-12-08", "2026-12-08", "Hot Topic Day"), event("main", "2026-12-09", "2026-12-11")] },
  "ieee-sp": { start: "2026-05-18", end: "2026-05-21", city: "San Francisco", country: "United States", region: "California", venue: "Hilton San Francisco Union Square", url: "https://sp2026.ieee-security.org/", events: [event("main", "2026-05-18", "2026-05-20"), event("workshop", "2026-05-21", "2026-05-21")] },
  sc: { start: "2026-11-15", end: "2026-11-20", city: "Chicago", country: "United States", region: "Illinois", venue: "McCormick Place", url: "https://sc26.supercomputing.org/", events: main("2026-11-15", "2026-11-20") },
  sigcomm: { start: "2026-08-17", end: "2026-08-21", city: "Denver", country: "United States", region: "Colorado", venue: "Colorado Convention Center", url: "https://conferences.sigcomm.org/sigcomm/2026/", events: [event("workshop", "2026-08-17", "2026-08-17"), event("tutorial", "2026-08-17", "2026-08-17"), event("main", "2026-08-18", "2026-08-21")] },
  soda: { start: "2026-01-11", end: "2026-01-14", city: "Vancouver", country: "Canada", venue: "Hyatt Regency Vancouver", url: "https://www.siam.org/conferences-events/siam-conferences/soda26/", events: main("2026-01-11", "2026-01-14") },
  sosp: { start: "2026-09-29", end: "2026-10-02", city: "Prague", country: "Czechia", venue: "Clarion Congress Hotel Prague", url: "https://sigops.org/s/conferences/sosp/2026/", events: main("2026-09-29", "2026-10-02") },
  stoc: { start: "2026-06-22", end: "2026-06-27", city: "Salt Lake City", country: "United States", region: "Utah", url: "https://acm-stoc.org/stoc2026/", events: main("2026-06-22", "2026-06-27") },
  ubicomp: { start: "2026-10-11", end: "2026-10-15", city: "Shanghai", country: "China", venue: "Shanghai International Convention Center", url: "https://sigchi.org/events/ubicomp-iswc-2026/", sourceType: "official_organization", events: main("2026-10-11", "2026-10-15") },
  uist: { start: "2026-11-02", end: "2026-11-05", city: "Detroit", country: "United States", region: "Michigan", venue: "Detroit Marriott at the Renaissance Center", url: "https://uist.acm.org/2026/", events: [event("workshop", "2026-11-02", "2026-11-02"), event("main", "2026-11-03", "2026-11-05")] },
  "usenix-security": { start: "2026-08-12", end: "2026-08-14", city: "Baltimore", country: "United States", region: "Maryland", venue: "Baltimore Marriott Waterfront", url: "https://www.usenix.org/conference/usenixsecurity26", events: main("2026-08-12", "2026-08-14") },
};

async function mainRun() {
  const file = path.join(process.cwd(), "data", "conferences.json");
  const records = JSON.parse(await readFile(file, "utf8")) as ConferenceRecord[];
  const verifiedAt = new Date().toISOString();
  let updated = 0;
  const next = records.map((record) => {
    const snapshot = AUDIT[record.seriesId];
    if (!snapshot || record.year !== 2026) return record;
    const locations: ConferenceLocation[] = snapshot.city || snapshot.country || snapshot.region || snapshot.venue
      ? [{ city: snapshot.city || null, country: snapshot.country || null, region: snapshot.region || null, role: "main", venue: snapshot.venue || null }]
      : [];
    const supports: ConferenceSource["supports"] = ["overall_dates"];
    if (locations.length) supports.push("location");
    if (snapshot.events?.length) supports.push("events");
    const source: ConferenceSource = {
      type: snapshot.sourceType || "official_conference_site",
      label: `${record.name} 2026 Official Source`,
      url: snapshot.url,
      supports,
    };
    updated += 1;
    return {
      ...record,
      status: locations.length && snapshot.events?.some((item) => item.type === "main") ? "confirmed" as const : "partial" as const,
      overallStart: snapshot.start,
      overallEnd: snapshot.end,
      locations,
      events: snapshot.events || [],
      sources: [source],
      lastVerifiedAt: verifiedAt,
      notes: snapshot.notes === undefined ? null : snapshot.notes,
    };
  });
  await writeFile(file, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  console.log(`Applied official 2026 audit to ${updated} conference records.`);
}

mainRun().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
