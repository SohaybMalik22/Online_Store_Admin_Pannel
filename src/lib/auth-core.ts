import { SignJWT, jwtVerify } from "jose";

/**
 * Runtime-agnostic half of auth: hashing and token work only, no next/headers.
 * Kept separate so the edge middleware and the plain-node scripts can both
 * import it — pulling in next/headers would break either one.
 */

export const SESSION_COOKIE = "sz_admin";
const ISSUER = "sonia-zari-admin";
/** Long enough that the owner is not re-logging in mid-edit. */
export const MAX_AGE_SECONDS = 60 * 60 * 24 * 14;

function secretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET missing or too short — generate one with: openssl rand -base64 48",
    );
  }
  return new TextEncoder().encode(secret);
}

/**
 * SHA-256 of the password salted with SESSION_SECRET. Not bcrypt — there is a
 * single credential that never leaves the owner's env file, and Web Crypto is
 * the only hash available in the edge middleware runtime.
 */
export async function hashPassword(password: string): Promise<string> {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET must be set before hashing");
  const data = new TextEncoder().encode(`${secret}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Constant-time compare, so a wrong password leaks no timing signal. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyPassword(password: string): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD_HASH;
  if (!expected) return false;
  return timingSafeEqual(await hashPassword(password), expected);
}

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(secretKey());
}

export async function readSessionToken(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { issuer: ISSUER });
    return payload.role === "admin" ? payload : null;
  } catch {
    return null;
  }
}
