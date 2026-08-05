import type { SyncResult, SyncStatusFile } from "@/lib/conference-types";
import { formatTimestamp } from "@/lib/date-utils";
import { SyncButton } from "./SyncButton";

interface Props {
  year: number;
  syncStatus: SyncStatusFile;
  onSyncStateChange: (status: SyncStatusFile | SyncResult) => void;
}

export function Header({ year, syncStatus, onSyncStateChange }: Props) {
  return (
    <header className="topbar">
      <a className="brand" href="#top" aria-label="AI Conference Calendar 首页">
        <span className="brand-mark">AC</span>
        <span><strong>AI Conference Calendar</strong><small>AI 顶会日历</small></span>
      </a>
      <div className="header-meta">
        <div className="year-chip" aria-label={`当前年份 ${year}`}><span>YEAR</span>{year}</div>
        <div className="last-sync"><span>上次同步</span><strong>{formatTimestamp(syncStatus.lastSuccessfulSyncAt)}</strong></div>
        <SyncButton status={syncStatus} onSyncStateChange={onSyncStateChange} />
      </div>
    </header>
  );
}
