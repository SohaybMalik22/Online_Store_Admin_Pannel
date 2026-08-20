import Link from "next/link";
import { list } from "@/lib/repo";
import { COLLECTIONS, type CategoryInput, type ProductInput } from "@/lib/schemas";
import { Badge, Button, EmptyState, PageHeader } from "@/components/ui";
import { previewUrl } from "@/lib/images";

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    list<ProductInput>(COLLECTIONS.products, { category: 1, order: 1 }),
    list<CategoryInput>(COLLECTIONS.categories),
  ]);
  const catName = new Map(categories.map((c) => [c.slug, c.name]));

  return (
    <>
      <PageHeader
        title="Products"
        count={products.length}
        description="Everything on the storefront's collection pages."
      >
        <Link href="/admin/products/new">
          <Button variant="primary">New product</Button>
        </Link>
      </PageHeader>

      {products.length === 0 ? (
        <EmptyState
          title="No products yet"
          hint="Add your first piece, or run npm run seed to import the original catalogue."
          action={
            <Link href="/admin/products/new">
              <Button variant="primary">New product</Button>
            </Link>
          }
        />
      ) : (
        <ul className="overflow-hidden rounded-xl border border-stone-200/90 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
          {products.map((p) => (
            <li key={p._id} className="border-b border-stone-100 last:border-0">
              <Link
                href={`/admin/products/${p._id}`}
                className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-stone-50"
              >
                <div className="h-14 w-11 shrink-0 overflow-hidden rounded-md bg-stone-200">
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
                  <p className="truncate text-sm font-medium text-stone-900">
                    {p.name}
                  </p>
                  <p className="truncate text-xs text-stone-500">
                    {catName.get(p.category) ?? p.category} · {p.tagline}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {!p.published && <Badge tone="muted">Hidden</Badge>}
                  {p.featured && <Badge tone="gold">Featured</Badge>}
                  {p.isNew && <Badge tone="green">New</Badge>}
                  <span className="ml-1 text-xs tabular-nums text-stone-400">
                    {p.images.length} photo{p.images.length === 1 ? "" : "s"}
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
