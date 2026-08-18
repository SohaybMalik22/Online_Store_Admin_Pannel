import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, readSessionToken } from "@/lib/auth-core";

/**
 * Everything except /login and the login endpoint requires a valid session.
 * Runs before any page renders, so no admin route can leak by forgetting a
 * per-page check.
 *
 * This is `proxy.ts`, not `middleware.ts` — Next 16 deprecated the old name
 * and its export along with it.
 */
export async function proxy(req: NextRequest) {
  const session = await readSessionToken(req.cookies.get(SESSION_COOKIE)?.value);
  if (session) {
    // Already signed in — don't show the login form again.
    if (req.nextUrl.pathname === "/login") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  }

  if (req.nextUrl.pathname === "/login") return NextResponse.next();

  // API callers get a status, humans get the form.
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const login = new URL("/login", req.url);
  login.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: [
    // Everything but Next internals and the login endpoint. /login IS matched
    // so an already-signed-in owner gets bounced to /admin; the handler lets
    // unauthenticated requests through. /api/auth/login must stay excluded, or
    // signing in would need a session to sign in.
    "/((?!_next/static|_next/image|favicon.ico|api/auth/login$).*)",
  ],
};
