const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export function toLocalDate(value: string): Date {
  if (!DATE_ONLY.test(value)) return new Date(value);
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDateRange(start: string | null, end: string | null, locale = "zh-CN"): string {
  if (!start) return "Date TBA";
  const startDate = toLocalDate(start);
  const endDate = end ? toLocalDate(end) : startDate;
  const sameDay = toDateKey(startDate) === toDateKey(endDate);
  const options: Intl.DateTimeFormatOptions = sameDay
    ? { year: "numeric", month: "short", day: "numeric" }
    : { year: "numeric", month: "short", day: "numeric" };
  if (sameDay) return new Intl.DateTimeFormat(locale, options).format(startDate);
  if (startDate.getFullYear() === endDate.getFullYear() && startDate.getMonth() === endDate.getMonth()) {
    const month = new Intl.DateTimeFormat(locale, { month: "short" }).format(startDate);
    return locale.startsWith("zh")
      ? `${startDate.getFullYear()}年 ${month}${startDate.getDate()}–${endDate.getDate()}日`
      : `${month} ${startDate.getDate()}–${endDate.getDate()}, ${startDate.getFullYear()}`;
  }
  return `${new Intl.DateTimeFormat(locale, options).format(startDate)} – ${new Intl.DateTimeFormat(locale, options).format(endDate)}`;
}

export function formatTimestamp(value: string | null): string {
  if (!value) return "尚未同步";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function daysFromToday(value: string, today = new Date()): number {
  const target = toLocalDate(value);
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.ceil((target.getTime() - now.getTime()) / 86_400_000);
}

export function isStale(value: string | null, hours = 24): boolean {
  if (!value) return true;
  return Date.now() - new Date(value).getTime() > hours * 3_600_000;
}
