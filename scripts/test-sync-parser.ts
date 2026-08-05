import assert from "node:assert/strict";
import type { ConferenceSourceConfig } from "@/lib/conference-types";
import { parseOfficialPage } from "@/lib/sync/parse-page";
import { extractDateRanges } from "@/lib/sync/normalize-date";

const source: ConferenceSourceConfig = {
  id: "sigcomm",
  name: "SIGCOMM",
  fullName: "ACM SIGCOMM Conference",
  category: "Other",
  tier: "additional",
  currentYearUrl: "https://conferences.sigcomm.org/sigcomm/2026/",
  officialDomains: ["conferences.sigcomm.org"],
  parser: "acm",
};

const page = `
  <html><head><title>ACM SIGCOMM 2026</title></head><body>
    <h1>ACM SIGCOMM 2026</h1>
    <p>The conference will be held August 17-21, 2026 in Denver, Colorado, USA.</p>
    <section>${"Program details. ".repeat(30)}<h2>Tentative Program Overview</h2><p>Speaker TBA</p></section>
  </body></html>`;

const candidate = parseOfficialPage(source, page, 2026);
assert.equal(candidate.overallStart, "2026-08-17");
assert.equal(candidate.overallEnd, "2026-08-21");
assert.notEqual(candidate.status, "tentative", "unrelated tentative program text must not downgrade official dates");
assert.notEqual(candidate.status, "tba", "unrelated TBA program text must not downgrade official dates");

const crossMonth = extractDateRanges("The conference will be held November 29-December 2, 2026.", 2026)[0];
assert.deepEqual([crossMonth.start, crossMonth.end], ["2026-11-29", "2026-12-02"]);

console.log("Sync parser regression checks passed.");
