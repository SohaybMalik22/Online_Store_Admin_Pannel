import { getDb } from "@/lib/db";
import { COLLECTIONS } from "@/lib/schemas";
import { activePipeline } from "@/lib/pipeline";

/** Counts straight from Mongo, or the reason we could not reach it. */
async function loadCounts() {
  try {
    const db = await getDb();
    const entries = await Promise.all(
      Object.values(COLLECTIONS).map(
        async (c) => [c, await db.collection(c).countDocuments()] as const,
      ),
    );
    return { counts: Object.fromEntries(entries), error: null as string | null };
  } catch (err) {
    return {
      counts: null,
      error: err instanceof Error ? err.message : "Could not reach MongoDB",
    };
  }
}

function Check({ ok, label, hint }: { ok: boolean; label: string; hint: string }) {
  return (
    <li className="flex items-start gap-3 py-2.5">
      <span
        aria-hidden
        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-xs font-bold ${
          ok ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
        }`}
      >
        {ok ? "✓" : "!"}
      </span>
      <span className="text-sm">
        <span className="font-medium text-stone-900">{label}</span>
        <span className="sr-only">{ok ? " — configured" : " — not configured"}</span>
        {!ok && <span className="block text-stone-500">{hint}</span>}
      </span>
    </li>
  );
}

export default async function AdminOverview() {
  const { counts, error } = await loadCounts();
  const env = process.env;
  const mongoSet = Boolean(env.MONGODB_URI && !env.MONGODB_URI.includes("USER:PASSWORD"));
  const cloudinarySet = Boolean(
    env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET,
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="mt-1 text-sm text-stone-500">
          Image pipeline:{" "}
          <span className="font-medium text-stone-700">{activePipeline()}</span>
          {activePipeline() === "passthrough" &&
            " — photos upload to Cloudinary unchanged"}
        </p>
      </div>

      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-stone-500">
          Setup
        </h2>
        <ul className="mt-2 divide-y divide-stone-100">
          <Check
            ok={Boolean(env.ADMIN_PASSWORD_HASH)}
            label="Admin password"
            hint='npm run hash-password -- "your-password" → paste into .env.local'
          />
          <Check
            ok={mongoSet}
            label="MongoDB Atlas"
            hint="Atlas → Connect → Drivers → paste into MONGODB_URI"
          />
          <Check
            ok={cloudinarySet}
            label="Cloudinary"
            hint="Cloudinary dashboard → Product Environment Credentials"
          />
          <Check
            ok={Boolean(env.REVALIDATE_SECRET)}
            label="Storefront revalidation"
            hint="Set REVALIDATE_SECRET here and the same value on the storefront"
          />
        </ul>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-stone-500">
          Content
        </h2>
        {error ? (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
            {mongoSet
              ? `Could not read the database: ${error}`
              : "Add MONGODB_URI to .env.local, then run npm run seed."}
          </p>
        ) : (
          <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Object.entries(counts!).map(([name, n]) => (
              <div key={name} className="rounded-lg bg-stone-50 px-4 py-3">
                <dt className="text-xs uppercase tracking-wide text-stone-500">
                  {name.replace(/([A-Z])/g, " $1")}
                </dt>
                <dd className="mt-0.5 text-xl font-semibold tabular-nums text-stone-900">
                  {n}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </div>
  );
}
