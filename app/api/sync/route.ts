import { NextResponse } from "next/server";
import { runConferenceSync } from "@/lib/sync/run-sync";

export const runtime = "nodejs";

let runningSync: Promise<Awaited<ReturnType<typeof runConferenceSync>>> | null = null;

export async function POST(request: Request) {
  try {
    let year = new Date().getFullYear();
    try {
      const body = (await request.json()) as { year?: unknown };
      if (typeof body?.year === "number" && Number.isInteger(body.year) && body.year >= 2000 && body.year <= 2100) year = body.year;
    } catch {
      // An empty body falls back to the current year.
    }
    runningSync ??= runConferenceSync(year).finally(() => { runningSync = null; });
    const result = await runningSync;
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "同步失败；本地数据未被覆盖。" }, { status: 500 });
  }
}
