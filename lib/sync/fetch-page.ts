export interface FetchedPage {
  url: string;
  status: number;
  html: string;
  fetchedAt: string;
}

export async function fetchPage(url: string, timeoutMs = 9_000): Promise<FetchedPage> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "user-agent": "AI-Conference-Calendar/1.0 (local personal calendar; official-source verification)",
        accept: "text/html,application/xhtml+xml,application/ld+json;q=0.9,*/*;q=0.6",
      },
    });
    if (!response.ok) throw new Error(`Official site returned HTTP ${response.status}`);
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html") && !contentType.includes("json")) throw new Error(`Unsupported content type: ${contentType || "unknown"}`);
    const html = await response.text();
    if (html.length < 120) throw new Error("Official page returned an unexpectedly short response");
    return { url: response.url, status: response.status, html, fetchedAt: new Date().toISOString() };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw new Error(`Official site timed out after ${timeoutMs / 1000}s`);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
