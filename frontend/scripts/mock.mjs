// Starts HIS on made-up data, with no backend and no database: the same on Windows, macOS and Linux.
//   npm run mock          development server
//   npm run mock:start    production build, then start it (faster pages: use this for the live demo)
// Port 3100, so it can run beside the normal app on 3000. Another port: npm run mock -- 3200
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const args = process.argv.slice(2);
const isProduction = args.includes("--production");
const port = args.find((arg) => /^\d+$/.test(arg)) ?? "3100";
const nextCommand = createRequire(import.meta.url).resolve("next/dist/bin/next");
const env = { ...process.env, HIS_MOCK: "1" };

function runNext(...nextArgs) {
  return spawnSync(process.execPath, [nextCommand, ...nextArgs], { env, stdio: "inherit" }).status ?? 1;
}

console.log(`\nHIS on made-up data: http://localhost:${port}\nEverything resets when you stop it.\n`);
if (isProduction) {
  const buildStatus = runNext("build");
  process.exit(buildStatus === 0 ? runNext("start", "-p", port) : buildStatus);
}
process.exit(runNext("dev", "-p", port));
