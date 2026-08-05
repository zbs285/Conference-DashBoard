import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ConferenceRecord, SyncStatusFile } from "./conference-types";

const DATA_DIR = path.join(process.cwd(), "data");

const EMPTY_SYNC_STATUS: SyncStatusFile = {
  lastAttemptAt: null,
  lastSuccessfulSyncAt: null,
  checked: 0,
  verified: 0,
  updated: 0,
  skipped: 0,
  failed: 0,
  incomplete: 0,
  running: false,
  errors: [],
  message: "尚未同步官方信息",
};

export async function readConferenceData(): Promise<ConferenceRecord[]> {
  try {
    const raw = await readFile(path.join(DATA_DIR, "conferences.json"), "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("Conference data must be an array");
    return parsed as ConferenceRecord[];
  } catch (error) {
    console.error("Unable to read local conference data:", error instanceof Error ? error.message : "unknown error");
    return [];
  }
}

export async function readSyncStatus(): Promise<SyncStatusFile> {
  try {
    const raw = await readFile(path.join(DATA_DIR, "sync-status.json"), "utf8");
    return { ...EMPTY_SYNC_STATUS, ...(JSON.parse(raw) as Partial<SyncStatusFile>), running: false };
  } catch {
    return EMPTY_SYNC_STATUS;
  }
}
