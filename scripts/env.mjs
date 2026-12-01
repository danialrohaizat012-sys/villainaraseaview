import { existsSync, readFileSync } from "node:fs";
export function loadEnv() {
  for (const f of [".env.local", ".env"]) {
    if (!existsSync(f)) continue;
    for (const line of readFileSync(f, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^"(.*)"$/, "$1");
    }
  }
  if (!process.env.DATABASE_URL) { console.error("DATABASE_URL tidak ditetapkan (.env.local)"); process.exit(1); }
}
