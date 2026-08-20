import Link from "next/link";
import { list } from "@/lib/repo";
import { COLLECTIONS, type CategoryInput, type ProductInput } from "@/lib/schemas";
import { previewUrl } from "@/lib/images";
import { Badge, Button, EmptyState, PageHeader } from "@/components/ui";
import { IconPlus } from "@/components/icons";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [all, categories] = await Promise.all([
    list<ProductInput>(COLLECTIONS.products, { category: 1, order: 1 }),
    list<CategoryInput>(COLLECTIONS.categories),
  ]);
  const catName = new Map(categories.map((c) => [c.slug, c.name]));

  // An unknown ?category= would otherwise silently show an empty list.
  const known = category && catName.has(category) ? category : null;
  const products = known ? all.filter((p) => p.category === known) : all;

  return (
    <>
      <PageHeader
        title={known ? (catName.get(known) as string) : "Products"}
        count={products.length}
        description={
          known
            ? `Filed under /collection/${known}`
            : "Everything on the storefront's collection pages."
        }
      >
        <Link href="/admin/products/new">
          <Button variant="primary">
            <span className="h-3.5 w-3.5">
              <IconPlus />
            </span>
            Add product
          </Button>
        </Link>
      </PageHeader>

      <nav className="mb-5 flex flex-wrap gap-1.5" aria-label="Filter by collection">
        <FilterChip href="/admin/products" active={!known} label="All" count={all.length} />
        {categories.map((c) => (
          <FilterChip
            key={c._id}
            href={`/admin/products?category=${c.slug}`}
            active={known === c.slug}
            label={c.name}
            count={all.filter((p) => p.category === c.slug).length}
          />
        ))}
      </nav>

      {products.length === 0 ? (
        <EmptyState
          title={known ? `Nothing in ${catName.get(known)} yet` : "No products yet"}
          hint={
            known
              ? "Add a piece and file it under this collection."
              : "Add your first piece, or run npm run seed to import the original catalogue."
          }
          action={
            <Link href="/admin/products/new">
              <Button variant="primary">Add product</Button>
            </Link>
          }
        />
      ) : (
        <ul className="overflow-hidden rounded-xl border border-line bg-white">
          {products.map((p) => (
            <li key={p._id} className="border-b border-line/50 last:border-0">
              <Link
                href={`/admin/products/${p._id}`}
                className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-ivory/70"
              >
                <div className="h-14 w-11 shrink-0 overflow-hidden rounded-md bg-ivory-deep">
                  {p.images[0] && previewUrl(p.images[0].id) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl(p.images[0].id, 120)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{p.name}</p>
                  <p className="truncate text-xs text-ink-soft">
                    {catName.get(p.category) ?? p.category} · {p.tagline}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {!p.published && <Badge tone="muted">Hidden</Badge>}
                  {p.featured && <Badge tone="gold">Featured</Badge>}
                  {p.isNew && <Badge tone="green">New</Badge>}
                  <span
                    className={`ml-1 text-xs tabular-nums ${
                      p.images.length === 0 ? "font-semibold text-red-600" : "text-ink-soft"
                    }`}
                  >
                    {p.images.length === 0 ? "no photos" : `${p.images.length} photo${p.images.length === 1 ? "" : "s"}`}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function FilterChip({
  href,
  active,
  label,
  count,
}: {
  href: string;
  active: boolean;
  label: string;
  count: number;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.82rem] transition-colors ${
        active
          ? "border-wine bg-wine text-ivory"
          : "border-line bg-white text-ink-soft hover:border-gold hover:text-ink"
      }`}
    >
      {label}
      <span className={`tabular-nums ${active ? "text-ivory/70" : "text-ink-soft/60"}`}>
        {count}
      </span>
    </Link>
  );
}
