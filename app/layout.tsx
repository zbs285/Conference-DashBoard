import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Conference Calendar · AI 顶会日历",
  description: "面向参会招聘的 AI 会议时间、地点与 Workshop 日历",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
