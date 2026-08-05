import { NextResponse } from "next/server";
import { runConferenceSync } from "@/lib/sync/run-sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let runningSync: Promise<Awaited<ReturnType<typeof runConferenceSync>>> | null = null;

export async function POST() {
  try {
    runningSync ??= runConferenceSync().finally(() => { runningSync = null; });
    const result = await runningSync;
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "同步失败；本地数据未被覆盖。" }, { status: 500 });
  }
}
