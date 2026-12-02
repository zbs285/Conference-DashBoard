#!/usr/bin/env node
// Static export for GitHub Pages: prerenders the whole site from the local
// JSON data in data/. Set NEXT_PUBLIC_BASE_PATH to override the default
// subpath (e.g. when the repository is renamed or deployed to a user site).
import { spawnSync } from "node:child_process";

process.env.STATIC_EXPORT ??= "1";
process.env.NEXT_PUBLIC_BASE_PATH ??= "/Conference-DashBoard";
process.env.NEXT_TELEMETRY_DISABLED ??= "1";

const result = spawnSync("npx", ["next", "build"], { stdio: "inherit", shell: process.platform === "win32" });
process.exit(result.status ?? 1);
