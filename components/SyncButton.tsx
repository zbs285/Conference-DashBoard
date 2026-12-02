"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SyncResult, SyncStatusFile } from "@/lib/conference-types";

interface Props {
  year: number;
  status: SyncStatusFile;
  onSyncStateChange: (status: SyncStatusFile | SyncResult) => void;
}

export function SyncButton({ year, status, onSyncStateChange }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const sync = async () => {
    setBusy(true);
    onSyncStateChange({ ...status, running: true, message: `正在同步 ${year} 年官方会议网站……` });
    try {
      const response = await fetch("/api/sync", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ year }),
      });
      const result = (await response.json()) as SyncResult & { error?: string };
      if (!response.ok) throw new Error(result.error || "同步请求失败");
      onSyncStateChange(result);
      router.refresh();
    } catch (error) {
      onSyncStateChange({ ...status, running: false, message: error instanceof Error ? error.message : "同步失败；仍在展示上次成功数据。" });
    } finally {
      setBusy(false);
    }
  };

  return <button className="sync-button" type="button" onClick={sync} disabled={busy || status.running}><span className={busy || status.running ? "spin" : ""}>↻</span>{busy || status.running ? "正在同步…" : `同步 ${year} 官方信息`}</button>;
}
