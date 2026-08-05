import type { SyncStatusFile } from "@/lib/conference-types";
import { formatTimestamp } from "@/lib/date-utils";

export function SyncStatus({ status }: { status: SyncStatusFile }) {
  return (
    <section className="sync-status" aria-label="数据同步状态">
      <div className="sync-status-title"><span className={status.running ? "pulse" : ""} /><div><strong>{status.running ? "正在同步官方会议网站……" : status.message}</strong><small>本地 JSON · 上次成功 {formatTimestamp(status.lastSuccessfulSyncAt)}</small></div></div>
      <div className="sync-metrics">
        <span><strong>{status.checked}</strong>检查</span><span><strong>{status.verified}</strong>验证</span><span><strong>{status.updated}</strong>更新</span><span><strong>{status.incomplete}</strong>不完整</span><span><strong>{status.failed}</strong>失败</span>
      </div>
      {status.errors.length ? <details><summary>查看最近 {status.errors.length} 条同步问题</summary><ul>{status.errors.slice(0, 8).map((error) => <li key={`${error.conferenceId}-${error.at}`}><strong>{error.conferenceId.toUpperCase()}</strong>{error.message}</li>)}</ul></details> : null}
    </section>
  );
}
