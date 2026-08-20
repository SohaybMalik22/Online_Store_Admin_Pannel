/**
 * Tell the storefront a document changed so its cached pages re-render.
 *
 * Best-effort by design: the admin write has already succeeded by the time this
 * runs, and a storefront that is down or misconfigured must not turn a
 * successful save into a failed one. Failures are reported, not thrown.
 */
export async function pingStorefront(paths: string[]): Promise<string | null> {
  const base = process.env.STOREFRONT_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!base || !secret) return "Storefront revalidation is not configured";

  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/api/revalidate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, paths }),
      // The owner is waiting on a form submit; don't hang on a cold start.
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return `Storefront returned ${res.status}`;
    return null;
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      return "Storefront did not respond in time";
    }
    return "Could not reach the storefront";
  }
}
