import { runConferenceSync } from "@/lib/sync/run-sync";

const yearArgument = process.argv.find((argument) => /^--year=\d{4}$/.test(argument));
const year = yearArgument ? Number(yearArgument.split("=")[1]) : new Date().getFullYear();

async function main() {
  const result = await runConferenceSync(year);
  console.log(result.message);
  console.log(`Verified: ${result.verified} · Updated: ${result.updated} · Skipped: ${result.skipped} · Failed: ${result.failed} · ${result.durationMs}ms`);
  if (result.errors.length) {
    console.log("Recent issues:");
    for (const error of result.errors.slice(0, 12)) console.log(`- ${error.conferenceId}: ${error.message}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Unexpected sync error");
  process.exitCode = 1;
});
