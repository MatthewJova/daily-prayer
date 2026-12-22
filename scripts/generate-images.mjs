import { spawnSync } from "node:child_process";
import path from "node:path";

// Ikon aplikasi dan favicon dibuat dari public/logo.png (wordmark "Your Prayer").
const script = path.join(process.cwd(), "scripts", "generate-icons.ps1");
const result = spawnSync(
  "powershell",
  ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script],
  { stdio: "inherit" },
);

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
