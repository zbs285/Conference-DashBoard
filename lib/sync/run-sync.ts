import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { sourcesForYear, sourceUrlForYear } from "@/config/conference-sources";
import type { ConferenceRecord, ConferenceSourceConfig, ParsedConferenceCandidate, ParserName, SyncError, SyncResult, SyncStatusFile } from "@/lib/conference-types";
import { fetchPage } from "./fetch-page";
import { mergeTrustedCandidate } from "./compare-records";
import { validateResult } from "./validate-result";
import { genericParser } from "@/scripts/parsers/generic-parser";
import { icmlParser } from "@/scripts/parsers/icml-parser";
import { neuripsParser } from "@/scripts/parsers/neurips-parser";
import { iclrParser } from "@/scripts/parsers/iclr-parser";
import { aclParser } from "@/scripts/parsers/acl-parser";
import { cvprParser } from "@/scripts/parsers/cvpr-parser";
import { kddParser } from "@/scripts/parsers/kdd-parser";
import { aaaiParser } from "@/scripts/parsers/aaai-parser";
import { ieeeParser } from "@/scripts/parsers/ieee-parser";
import { acmParser } from "@/scripts/parsers/acm-parser";

type Parser = (source: ConferenceSourceConfig, html: string, year: number) => ParsedConferenceCandidate;
const parsers: Record<ParserName, Parser> = {
  generic: genericParser,
  icml: icmlParser,
  neurips: neuripsParser,
  iclr: iclrParser,
  acl: aclParser,
  cvpr: cvprParser,
  kdd: kddParser,
  aaai: aaaiParser,
  ieee: ieeeParser,
  acm: acmParser,
};

const DATA_DIR = path.join(process.cwd(), "data");
const CONFERENCE_FILE = path.join(DATA_DIR, "conferences.json");
const STATUS_FILE = path.join(DATA_DIR, "sync-status.json");

async function atomicJsonWrite(filePath: string, value: unknown): Promise<void> {
  const tempPath = `${filePath}.${process.pid}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(tempPath, filePath);
}

async function readConferenceFileStrict(): Promise<ConferenceRecord[]> {
  const raw = await readFile(CONFERENCE_FILE, "utf8");
  const value: unknown = JSON.parse(raw);
  if (!Array.isArray(value)) throw new Error("conferences.json must contain an array");
  for (const record of value) {
    if (!record || typeof record !== "object" || typeof (record as ConferenceRecord).id !== "string") throw new Error("conferences.json contains an invalid record");
  }
  return value as ConferenceRecord[];
}

async function previousStatus(): Promise<SyncStatusFile | null> {
  try { return JSON.parse(await readFile(STATUS_FILE, "utf8")) as SyncStatusFile; } catch { return null; }
}

function errorEntry(source: ConferenceSourceConfig, url: string, message: string): SyncError {
  return { conferenceId: source.id, url, message: message.replace(/\s+/g, " ").slice(0, 280), at: new Date().toISOString() };
}

async function mapWithConcurrency<T, R>(items: T[], concurrency: number, worker: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;
  async function runWorker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, runWorker));
  return results;
}

interface ConferenceSyncOutcome {
  source: ConferenceSourceConfig;
  status: "verified" | "skipped" | "failed";
  candidate?: ParsedConferenceCandidate;
  verifiedAt?: string;
  error?: SyncError;
}

export async function runConferenceSync(year = new Date().getFullYear()): Promise<SyncResult> {
  const startedAtMs = Date.now();
  const attemptAt = new Date().toISOString();
  const oldStatus = await previousStatus();
  let conferences: ConferenceRecord[];
  try {
    conferences = await readConferenceFileStrict();
  } catch (error) {
    const message = `本地 conferences.json 格式异常，已停止同步且未覆盖原文件：${error instanceof Error ? error.message : "unknown error"}`;
    const failedStatus: SyncResult = {
      lastAttemptAt: attemptAt,
      lastSuccessfulSyncAt: oldStatus?.lastSuccessfulSyncAt || null,
      checked: 0, verified: 0, updated: 0, skipped: 0, failed: 1, incomplete: 0,
      running: false,
      errors: [{ conferenceId: "local-data", url: CONFERENCE_FILE, message, at: attemptAt }],
      message,
      durationMs: Date.now() - startedAtMs,
    };
    await atomicJsonWrite(STATUS_FILE, failedStatus);
    return failedStatus;
  }

  const sources = sourcesForYear(year);
  await atomicJsonWrite(STATUS_FILE, {
    ...(oldStatus || {}), lastAttemptAt: attemptAt, running: true, checked: 0, verified: 0, updated: 0, skipped: 0, failed: 0,
    message: "正在同步官方会议网站……", errors: [],
  });

  const outcomes = await mapWithConcurrency(sources, 4, async (source): Promise<ConferenceSyncOutcome> => {
    const url = sourceUrlForYear(source, year);
    try {
      const page = await fetchPage(url);
      const oldRecord = conferences.find((record) => record.seriesId === source.id && record.year === year);
      if (!oldRecord) return { source, status: "skipped", error: errorEntry(source, page.url, "No matching local conference record") };
      const candidate = parsers[source.parser](source, page.html, year);
      const validation = validateResult(candidate, source, oldRecord, page.html, page.url, year);
      if (!validation.valid) return { source, status: "skipped", error: errorEntry(source, page.url, validation.reasons.join("; ")) };
      return { source, status: "verified", candidate, verifiedAt: page.fetchedAt };
    } catch (error) {
      return { source, status: "failed", error: errorEntry(source, url, error instanceof Error ? error.message : "Unknown sync error") };
    }
  });

  let updated = 0;
  let verified = 0;
  let skipped = 0;
  let failed = 0;
  const errors: SyncError[] = [];

  for (const outcome of outcomes) {
    if (outcome.status === "failed") failed += 1;
    if (outcome.status === "skipped") skipped += 1;
    if (outcome.error) errors.push(outcome.error);
    if (outcome.status !== "verified" || !outcome.candidate || !outcome.verifiedAt) continue;
    const index = conferences.findIndex((record) => record.seriesId === outcome.source.id && record.year === year);
    if (index < 0) continue;
    const merged = mergeTrustedCandidate(conferences[index], outcome.candidate, outcome.verifiedAt);
    conferences[index] = merged.record;
    verified += 1;
    if (merged.changed) updated += 1;
  }

  if (verified > 0) await atomicJsonWrite(CONFERENCE_FILE, conferences);
  const incomplete = conferences.filter((record) => record.year === year && (!record.overallStart || !record.overallEnd || record.events.length === 0 || ["partial", "tentative", "tba"].includes(record.status))).length;
  const message = verified > 0
    ? `同步完成：检查 ${sources.length} 个会议，更新 ${updated} 个会议，${incomplete} 个会议日期或日程尚未完整公布。`
    : `未能从官方站点完成验证；继续展示上一次成功数据。检查 ${sources.length} 个会议，失败 ${failed} 个，跳过 ${skipped} 个。`;
  const result: SyncResult = {
    lastAttemptAt: attemptAt,
    lastSuccessfulSyncAt: verified > 0 ? new Date().toISOString() : oldStatus?.lastSuccessfulSyncAt || null,
    checked: sources.length,
    verified,
    updated,
    skipped,
    failed,
    incomplete,
    running: false,
    errors: errors.slice(0, 50),
    message,
    durationMs: Date.now() - startedAtMs,
  };
  await atomicJsonWrite(STATUS_FILE, result);
  return result;
}
