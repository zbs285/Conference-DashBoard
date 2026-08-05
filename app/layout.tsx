import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Conference Calendar · 学术会议日历",
  description: "按关注级别组织的计算机学术会议时间、地点与 Workshop 日历",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
