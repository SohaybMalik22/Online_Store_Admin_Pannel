"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { deleteProduct } from "@/lib/actions";
import { previewUrl } from "@/lib/images";
import { Badge } from "@/components/ui";
import {
  IconArrowRight,
  IconBox,
  IconLayers,
  IconPencil,
  IconPlus,
  IconSearch,
  IconSparkle,
  IconTrash,
  IconWarning,
} from "@/components/icons";

/** The dashboard is a summary — the full table lives on /admin/products. */
const PREVIEW_ROWS = 5;

export type Row = {
  _id: string;
  name: string;
  slug: string;
  tagline: string;
  category: string;
  published: boolean;
  featured: boolean;
  isNew: boolean;
  photos: number;
  cover: string | null;
};

export type CategoryCard = {
  _id: string;
  slug: string;
  name: string;
  count: number;
  cover: string | null;
  thumbs: string[];
};

export type Stats = {
  products: number;
  recent: number;
  noPhotos: number;
  hidden: number;
};

/* ------------------------------------------------------------------- stats */

function StatCard({
  label,
  value,
  note,
  icon,
  tone,
  href,
}: {
  label: string;
  value: number | string;
  note?: React.ReactNode;
  icon: React.ReactNode;
  tone: "wine" | "gold" | "warn";
  href: string;
}) {
  const chips = {
    wine: "bg-blush-soft text-wine",
    gold: "bg-gold-soft/40 text-[#7a5f12]",
    warn: "bg-red-50 text-red-700",
  };
  return (
    <Link
      href={href}
      className="group rounded-xl border border-line bg-white p-4 transition-shadow hover:shadow-[0_4px_20px_rgb(43_43_43/0.07)]"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow text-ink-soft">{label}</p>
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${chips[tone]}`}>
          <span className="h-4 w-4">{icon}</span>
        </span>
      </div>
      <p className="font-display mt-2.5 text-[2rem] font-medium leading-none tabular-nums text-ink">
        {value}
      </p>
      {note && <p className="mt-1.5 text-xs text-ink-soft">{note}</p>}
    </Link>
  );
}

/* -------------------------------------------------------------- categories */

function CategorySection({ categories }: { categories: CategoryCard[] }) {
  return (
    <section className="mt-7">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[1.15rem] font-medium text-ink">
            Collections
          </h2>
          <p className="text-sm text-ink-soft">
            Every product is filed under one of these.
          </p>
        </div>
        <Link
          href="/admin/categories/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-wine px-3.5 py-2 text-sm font-medium text-ivory transition-colors hover:bg-wine-deep"
        >
          <span className="h-3.5 w-3.5">
            <IconPlus />
          </span>
          Add collection
        </Link>
      </div>

      {/* auto-fit + 1fr: empty tracks collapse, so however many collections
          there are the row fills edge to edge instead of leaving dead columns.
          The card is horizontal, which keeps it short no matter how wide the
          slot gets. */}
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(19rem,1fr))]">
        {categories.map((c) => (
          <div
            key={c._id}
            className="flex gap-3 rounded-xl border border-line bg-white p-3 transition-shadow hover:shadow-[0_4px_20px_rgb(43_43_43/0.07)]"
          >
            <div className="relative h-[6.5rem] w-20 shrink-0 overflow-hidden rounded-lg bg-ivory-deep">
              {c.cover && previewUrl(c.cover) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl(c.cover, 240)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display truncate text-[1rem] leading-tight text-ink">
                    {c.name}
                  </p>
                  <p className="mt-0.5 truncate text-[0.7rem] text-ink-soft">
                    /collection/{c.slug}
                  </p>
                </div>
                <span className="shrink-0 rounded bg-ivory-deep px-1.5 py-0.5 text-[0.65rem] font-semibold tabular-nums text-ink-soft">
                  {c.count}
                </span>
              </div>

              {c.thumbs.length > 0 && (
                <ul className="mt-2 flex gap-1">
                  {c.thumbs.map((t, i) => (
                    <li key={i} className="h-8 w-6 overflow-hidden rounded bg-ivory-deep">
                      {previewUrl(t) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={previewUrl(t, 80)}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </li>
                  ))}
                  {c.count > c.thumbs.length && (
                    <li className="grid h-8 w-6 place-items-center rounded bg-ivory-deep text-[0.6rem] font-semibold text-ink-soft">
                      +{c.count - c.thumbs.length}
                    </li>
                  )}
                </ul>
              )}

              <div className="mt-auto flex items-center gap-3 pt-2">
                <Link
                  href={`/admin/products?category=${c.slug}`}
                  className="inline-flex items-center gap-1 text-[0.78rem] font-medium text-wine hover:underline"
                >
                  View products
                  <span className="h-3 w-3">
                    <IconArrowRight />
                  </span>
                </Link>
                <Link
                  href={`/admin/categories/${c._id}`}
                  className="ml-auto text-[0.78rem] text-ink-soft hover:text-ink hover:underline"
                >
                  Edit
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- table */

function ProductTable({
  rows,
  categoryNames,
}: {
  rows: Row[];
  categoryNames: Record<string, string>;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Searching looks at the whole catalogue; the dashboard only *previews* the
  // first few when idle, so the full list stays one click away on /admin/products.
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.name, r.slug, r.tagline, categoryNames[r.category] ?? r.category]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [rows, query, categoryNames]);

  const searching = query.trim().length > 0;
  const visible = searching ? matches : matches.slice(0, PREVIEW_ROWS);
  const hiddenCount = matches.length - visible.length;

  async function destroy(row: Row) {
    if (!confirm(`Delete "${row.name}"? This cannot be undone.`)) return;
    setBusyId(row._id);
    setError(null);
    const res = await deleteProduct(row._id);
    setBusyId(null);
    if (!res.ok) return setError(res.error);
    router.refresh();
  }

  return (
    <section className="mt-7 overflow-hidden rounded-xl border border-line bg-white">
      <header className="flex flex-wrap items-center gap-3 border-b border-line/70 px-5 py-4">
        <h2 className="font-display mr-auto text-[1.3rem] font-medium text-ink">
          Product inventory
        </h2>

        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/60">
            <IconSearch />
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="w-full rounded-lg border border-line bg-ivory py-2 pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-ink-soft/50 focus:border-gold focus:bg-white focus:ring-2 focus:ring-gold/20 sm:w-60"
          />
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-wine px-3.5 py-2 text-sm font-medium text-ivory transition-colors hover:bg-wine-deep"
        >
          <span className="h-3.5 w-3.5">
            <IconPlus />
          </span>
          Add product
        </Link>
      </header>

      {error && (
        <p role="alert" className="border-b border-red-100 bg-red-50 px-5 py-2.5 text-sm text-red-700">
          {error}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-ink-soft">
          {rows.length === 0
            ? "No products yet — add your first piece."
            : `Nothing matches “${query}”.`}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-line/70 bg-ivory/60">
                <th className="eyebrow px-5 py-2.5 text-ink-soft">Product</th>
                <th className="eyebrow px-3 py-2.5 text-ink-soft">Collection</th>
                <th className="eyebrow px-3 py-2.5 text-ink-soft">Status</th>
                <th className="eyebrow px-3 py-2.5 text-ink-soft">Photos</th>
                <th className="eyebrow px-5 py-2.5 text-right text-ink-soft">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr
                  key={r._id}
                  className={`border-b border-line/50 transition-colors last:border-0 hover:bg-ivory/70 ${
                    busyId === r._id ? "opacity-50" : ""
                  }`}
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-11 shrink-0 overflow-hidden rounded-md bg-ivory-deep">
                        {r.cover && previewUrl(r.cover) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={previewUrl(r.cover, 120)}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/products/${r._id}`}
                          className="block truncate text-sm font-medium text-ink hover:text-wine hover:underline"
                        >
                          {r.name}
                        </Link>
                        <p className="truncate text-xs text-ink-soft">/{r.slug}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-3 text-sm text-ink-soft">
                    {categoryNames[r.category] ?? r.category}
                  </td>

                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1">
                      {!r.published && <Badge tone="muted">Hidden</Badge>}
                      {r.published && r.featured && <Badge tone="gold">Featured</Badge>}
                      {r.published && !r.featured && r.isNew && (
                        <Badge tone="green">New</Badge>
                      )}
                      {r.published && !r.featured && !r.isNew && (
                        <Badge tone="neutral">Live</Badge>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-3">
                    <span
                      className={`text-sm tabular-nums ${
                        r.photos === 0 ? "font-semibold text-red-600" : "text-ink-soft"
                      }`}
                    >
                      {r.photos === 0 ? "none" : r.photos}
                    </span>
                  </td>

                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/products/${r._id}`}
                        aria-label={`Edit ${r.name}`}
                        className="grid h-8 w-8 place-items-center rounded-md text-ink-soft transition-colors hover:bg-ivory-deep hover:text-wine"
                      >
                        <span className="h-4 w-4">
                          <IconPencil />
                        </span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => destroy(r)}
                        disabled={busyId === r._id}
                        aria-label={`Delete ${r.name}`}
                        className="grid h-8 w-8 place-items-center rounded-md text-ink-soft transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
                      >
                        <span className="h-4 w-4">
                          <IconTrash />
                        </span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {visible.length > 0 && (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 px-5 py-3">
          <p className="text-xs text-ink-soft">
            {searching
              ? `${matches.length} match${matches.length === 1 ? "" : "es"} in ${rows.length} product${rows.length === 1 ? "" : "s"}`
              : hiddenCount > 0
                ? `Showing ${visible.length} of ${rows.length} — ${hiddenCount} more`
                : `${rows.length} product${rows.length === 1 ? "" : "s"}`}
          </p>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1 text-sm font-medium text-wine hover:underline"
          >
            View all {rows.length} products
            <span className="h-3.5 w-3.5">
              <IconArrowRight />
            </span>
          </Link>
        </footer>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------- shell */

export default function Dashboard({
  stats,
  categories,
  rows,
}: {
  stats: Stats;
  categories: CategoryCard[];
  rows: Row[];
}) {
  const categoryNames = Object.fromEntries(categories.map((c) => [c.slug, c.name]));

  return (
    <>
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total products"
          value={stats.products}
          note={`Across ${categories.length} collection${categories.length === 1 ? "" : "s"}`}
          icon={<IconBox />}
          tone="wine"
          href="/admin/products"
        />
        <StatCard
          label="Added this week"
          value={stats.recent}
          note="In the last 7 days"
          icon={<IconSparkle />}
          tone="gold"
          href="/admin/products"
        />
        <StatCard
          label="Missing photos"
          value={stats.noPhotos}
          note={
            stats.noPhotos > 0 ? (
              <span className="text-red-600">Renders as empty cards</span>
            ) : (
              "Every product has a photo"
            )
          }
          icon={<IconWarning />}
          tone={stats.noPhotos > 0 ? "warn" : "gold"}
          href="/admin/products"
        />
        <StatCard
          label="Hidden"
          value={stats.hidden}
          note="Not shown on the storefront"
          icon={<IconLayers />}
          tone="wine"
          href="/admin/products"
        />
      </div>

      <CategorySection categories={categories} />
      <ProductTable rows={rows} categoryNames={categoryNames} />
    </>
  );
}
