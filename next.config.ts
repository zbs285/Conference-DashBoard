import type { NextConfig } from "next";

// STATIC_EXPORT=1 switches the app to a fully static build for GitHub Pages:
// pages are prerendered from the local JSON data at build time and the
// /api/sync route is disabled (updates go through git push + Actions).
const isStaticExport = process.env.STATIC_EXPORT === "1";
// Project pages on github.io are served from a subpath (e.g. /Conference-DashBoard).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    root: process.cwd(),
  },
  basePath: basePath || undefined,
  ...(isStaticExport ? { output: "export", images: { unoptimized: true } } : {}),
};

export default nextConfig;
