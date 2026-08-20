import Link from "next/link";
import { getDb } from "@/lib/db";
import { COLLECTIONS, type CategoryInput, type ProductInput } from "@/lib/schemas";
import { list } from "@/lib/repo";
import { activePipeline } from "@/lib/pipeline";
import { Card, PageHeader } from "@/components/ui";
import Dashboard, {
  type CategoryCard,
  type Row,
  type Stats,
} from "./Dashboard";

/** How many product thumbs to preview on a collection card. */
const THUMBS = 4;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

async function load(now: number) {
  const db = await getDb();
  const [products, categories] = await Promise.all([
    list<ProductInput>(COLLECTIONS.products, { order: 1 }),
    list<CategoryInput>(COLLECTIONS.categories),
  ]);
  // Recency comes from createdAt, which the repo already serialises.
  const recent = products.filter(
    (p) => p.createdAt && now - Date.parse(p.createdAt) < WEEK_MS,
  ).length;

  const stats: Stats = {
    products: products.length,
    recent,
    noPhotos: products.filter((p) => p.images.length === 0).length,
    hidden: products.filter((p) => !p.published).length,
  };

  const cards: CategoryCard[] = categories.map((c) => {
    const own = products.filter((p) => p.category === c.slug);
    return {
      _id: c._id,
      slug: c.slug,
      name: c.name,
      count: own.length,
      cover: c.cover?.id ?? null,
      thumbs: own
        .slice(0, THUMBS)
        .map((p) => p.images[0]?.id)
        .filter((id): id is string => Boolean(id)),
    };
  });

  const rows: Row[] = products.map((p) => ({
    _id: p._id,
    name: p.name,
    slug: p.slug,
    tagline: p.tagline,
    category: p.category,
    published: p.published,
    featured: p.featured,
    isNew: p.isNew,
    photos: p.images.length,
    cover: p.images[0]?.id ?? null,
  }));

  void db; // connection already proven by the queries above
  return { stats, cards, rows };
}

export default async function AdminOverview() {
  const env = process.env;
  const mongoSet = Boolean(
    env.MONGODB_URI && !env.MONGODB_URI.includes("USER:PASSWORD"),
  );
  const cloudinarySet = Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_CLOUD_NAME !== "TODO_fill_this_in" &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET,
  );

  let data: Awaited<ReturnType<typeof load>> | null = null;
  let error: string | null = null;
  try {
    data = await load(Date.now());
  } catch (err) {
    error = err instanceof Error ? err.message : "Could not reach MongoDB";
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Everything the storefront reads lives here."
      >
        {!cloudinarySet && (
          <Link
            href="/admin/setup"
            className="rounded-lg border border-gold/50 bg-gold-soft/25 px-3 py-1.5 text-[0.8rem] font-medium text-[#7a5f12] transition-colors hover:bg-gold-soft/45"
          >
            Photo uploads not configured
          </Link>
        )}
      </PageHeader>

      {error ? (
        <Card>
          <p className="text-sm text-wine">
            {mongoSet
              ? `Could not read the database: ${error}`
              : "Add MONGODB_URI to .env.local, then run npm run seed."}
          </p>
        </Card>
      ) : (
        <Dashboard
          stats={data!.stats}
          categories={data!.cards}
          rows={data!.rows}
        />
      )}

      <p className="mt-8 text-xs text-ink-soft">
        Image pipeline: <span className="font-medium">{activePipeline()}</span>
        {activePipeline() === "passthrough" &&
          " — photos upload to Cloudinary unchanged."}{" "}
        <Link href="/admin/setup" className="text-wine hover:underline">
          Setup status
        </Link>
      </p>
    </>
  );
}
