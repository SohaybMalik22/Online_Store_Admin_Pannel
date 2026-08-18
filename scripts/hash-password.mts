/**
 * Turn a plaintext password into the ADMIN_PASSWORD_HASH value.
 * Usage: npm run hash-password -- "my-password"
 */
import { readFileSync } from "node:fs";

function loadEnv() {
  try {
    for (const line of readFileSync(".env.local", "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
    }
  } catch {
    /* no .env.local yet — the check below will explain */
  }
}

const password = process.argv[2];
if (!password) {
  console.error('Usage: npm run hash-password -- "your-password"');
  process.exit(1);
}

loadEnv();
if (!process.env.SESSION_SECRET) {
  console.error(
    "SESSION_SECRET must be set in .env.local first.\n" +
      "Generate one with:  openssl rand -base64 48",
  );
  process.exit(1);
}

const { hashPassword } = await import("../src/lib/auth-core.ts");
console.log(`\nADMIN_PASSWORD_HASH="${await hashPassword(password)}"\n`);
console.log("Paste that line into .env.local\n");
