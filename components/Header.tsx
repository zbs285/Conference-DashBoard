"use client";

import type { SyncResult, SyncStatusFile } from "@/lib/conference-types";
import { formatTimestamp } from "@/lib/date-utils";
import { SyncButton } from "./SyncButton";

interface Props {
  year: number;
  availableYears: number[];
  onYearChange: (year: number) => void;
  syncStatus: SyncStatusFile;
  onSyncStateChange: (status: SyncStatusFile | SyncResult) => void;
  staticMode: boolean;
}

export function Header({ year, availableYears, onYearChange, syncStatus, onSyncStateChange, staticMode }: Props) {
  return (
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Conference Calendar 首页">
        <span className="brand-mark">CC</span>
        <span><strong>Conference Calendar</strong><small>学术会议日历</small></span>
      </a>
      <div className="header-meta">
        <div className="year-switcher" role="group" aria-label="切换年份">
          <span>YEAR</span>
          {availableYears.map((option) => (
            <button
              key={option}
              type="button"
              className={option === year ? "year-option active" : "year-option"}
              aria-pressed={option === year}
              onClick={() => onYearChange(option)}
            >{option}</button>
          ))}
        </div>
        <div className="last-sync"><span>{staticMode ? "数据更新于" : "上次同步"}</span><strong>{formatTimestamp(syncStatus.lastSuccessfulSyncAt)}</strong></div>
        {staticMode ? null : <SyncButton year={year} status={syncStatus} onSyncStateChange={onSyncStateChange} />}
      </div>
    </header>
  );
}
