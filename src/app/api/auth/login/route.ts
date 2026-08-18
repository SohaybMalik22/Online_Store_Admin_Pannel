import { NextResponse } from "next/server";
import { createSessionToken, setSessionCookie, verifyPassword } from "@/lib/auth";

/** Deliberately vague on failure — no hint about which half was wrong. */
const DENIED = { error: "Incorrect password" };

export async function POST(req: Request) {
  let password: unknown;
  try {
    ({ password } = await req.json());
  } catch {
    return NextResponse.json({ error: "Malformed request" }, { status: 400 });
  }

  if (typeof password !== "string" || password.length === 0) {
    return NextResponse.json(DENIED, { status: 401 });
  }

  if (!process.env.ADMIN_PASSWORD_HASH) {
    return NextResponse.json(
      {
        error:
          "No admin password is set. Run: npm run hash-password -- \"your-password\" " +
          "and put the result in .env.local",
      },
      { status: 503 },
    );
  }

  if (!(await verifyPassword(password))) {
    // Blunt the brute-force edge a little without a store to rate-limit in.
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json(DENIED, { status: 401 });
  }

  await setSessionCookie(await createSessionToken());
  return NextResponse.json({ ok: true });
}
