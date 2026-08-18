import { cookies } from "next/headers";
import {
  MAX_AGE_SECONDS,
  SESSION_COOKIE,
  readSessionToken,
} from "./auth-core";

/** Cookie-bound auth helpers. Server components and route handlers only. */

export {
  SESSION_COOKIE,
  hashPassword,
  verifyPassword,
  createSessionToken,
  readSessionToken,
} from "./auth-core";

export async function setSessionCookie(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function isAuthenticated(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return (await readSessionToken(token)) !== null;
}
