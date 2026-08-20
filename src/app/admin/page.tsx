import Link from "next/link";
import { getDb } from "@/lib/db";
import { COLLECTIONS } from "@/lib/schemas";
import { activePipeline } from "@/lib/pipeline";
import { Badge, Card, PageHeader } from "@/components/ui";

type Stats = {
  products: number;
  hidden: number;
  featured: number;
  missingPhotos: number;
  categories: number;
  slides: number;
  testimonials: number;
  usps: number;
};

async function loadStats(): Promise<{ stats: Stats | null; error: string | null }> {
  try {
    const db = await getDb();
    const p = db.collection(COLLECTIONS.products);
    const [products, hidden, featured, missingPhotos, categories, slides, testimonials, usps] =
      await Promise.all([
        p.countDocuments(),
        p.countDocuments({ published: false }),
        p.countDocuments({ featured: true, published: true }),
        p.countDocuments({ $or: [{ images: { $size: 0 } }, { images: { $exists: false } }] }),
        db.collection(COLLECTIONS.categories).countDocuments(),
        db.collection(COLLECTIONS.heroSlides).countDocuments({ published: true }),
        db.collection(COLLECTIONS.testimonials).countDocuments(),
        db.collection(COLLECTIONS.usps).countDocuments(),
      ]);
    return {
      stats: { products, hidden, featured, missingPhotos, categories, slides, testimonials, usps },
      error: null,
    };
  } catch (err) {
    return {
      stats: null,
      error: err instanceof Error ? err.message : "Could not reach MongoDB",
    };
  }
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-stone-200/90 bg-white p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-shadow hover:shadow-md"
    >
      <p className="text-2xl font-semibold tabular-nums tracking-tight text-stone-900">
        {value}
      </p>
      <p className="mt-0.5 text-[0.8rem] text-stone-500">{label}</p>
    </Link>
  );
}

function Check({ ok, label, hint }: { ok: boolean; label: string; hint: string }) {
  return (
    <li className="flex items-start gap-3 py-2.5">
      <span
        aria-hidden
        className={`mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.7rem] font-bold ${
          ok ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
        }`}
      >
        {ok ? "✓" : "!"}
      </span>
      <span className="min-w-0 text-sm">
        <span className="font-medium text-stone-900">{label}</span>
        <span className="sr-only">{ok ? " — ready" : " — needs setting up"}</span>
        {!ok && <span className="mt-0.5 block break-words text-stone-500">{hint}</span>}
      </span>
    </li>
  );
}

export default async function AdminOverview() {
  const { stats, error } = await loadStats();
  const env = process.env;
  const mongoSet = Boolean(env.MONGODB_URI && !env.MONGODB_URI.includes("USER:PASSWORD"));
  const cloudinarySet = Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_CLOUD_NAME !== "TODO_fill_this_in" &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET,
  );
  const outstanding =
    [Boolean(env.ADMIN_PASSWORD_HASH), mongoSet, cloudinarySet].filter((v) => !v).length;

  return (
    <>
      <PageHeader title="Overview" description="Everything the storefront reads lives here.">
        <Badge tone={activePipeline() === "gemini" ? "gold" : "neutral"}>
          {activePipeline()}
        </Badge>
      </PageHeader>

      {error ? (
        <Card>
          <p className="text-sm text-amber-800">
            {mongoSet
              ? `Could not read the database: ${error}`
              : "Add MONGODB_URI to .env.local, then run npm run seed."}
          </p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Products" value={stats!.products} href="/admin/products" />
            <Stat label="Categories" value={stats!.categories} href="/admin/categories" />
            <Stat label="Carousel slides" value={stats!.slides} href="/admin/hero" />
            <Stat label="Testimonials" value={stats!.testimonials} href="/admin/testimonials" />
          </div>

          {(stats!.hidden > 0 || stats!.missingPhotos > 0) && (
            <div className="mt-4">
              <Card title="Worth a look">
                <ul className="space-y-1.5 text-sm text-stone-600">
                  {stats!.missingPhotos > 0 && (
                    <li>
                      <Link href="/admin/products" className="text-amber-700 underline">
                        {stats!.missingPhotos} product
                        {stats!.missingPhotos === 1 ? "" : "s"} with no photos
                      </Link>{" "}
                      — these render as empty cards on the storefront.
                    </li>
                  )}
                  {stats!.hidden > 0 && (
                    <li>
                      {stats!.hidden} product{stats!.hidden === 1 ? " is" : "s are"} hidden
                      from the storefront.
                    </li>
                  )}
                </ul>
              </Card>
            </div>
          )}
        </>
      )}

      <div className="mt-5">
        <Card
          title="Setup"
          description={
            outstanding === 0
              ? "All set."
              : `${outstanding} thing${outstanding === 1 ? "" : "s"} still to configure.`
          }
        >
          <ul className="divide-y divide-stone-100">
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
              hint="Cloudinary dashboard → API Keys. Needs cloud name, API key and API secret — photo uploads fail without all three."
            />
            <Check
              ok={Boolean(env.REVALIDATE_SECRET)}
              label="Storefront revalidation"
              hint="Set REVALIDATE_SECRET here and the same value on the storefront"
            />
          </ul>
        </Card>
      </div>
    </>
  );
}
