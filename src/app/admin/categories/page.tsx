import Link from "next/link";
import { list } from "@/lib/repo";
import { COLLECTIONS, type CategoryInput, type ProductInput } from "@/lib/schemas";
import { Button, PageHeader } from "@/components/ui";
import { IconPlus } from "@/components/icons";
import { previewUrl } from "@/lib/images";

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([
    list<CategoryInput>(COLLECTIONS.categories),
    list<ProductInput>(COLLECTIONS.products),
  ]);
  const counts = products.reduce<Record<string, number>>((acc, p) => {
    acc[p.category] = (acc[p.category] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <PageHeader
        title="Collections"
        count={categories.length}
        description="Products are filed under these. Each one gets its own storefront page."
      >
        <Link href="/admin/categories/new">
          <Button variant="primary">
            <span className="h-3.5 w-3.5">
              <IconPlus />
            </span>
            Add collection
          </Button>
        </Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c._id}
            href={`/admin/categories/${c._id}`}
            className="group overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-[0_4px_20px_rgb(43_43_43/0.07)]"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-ivory-deep">
              {previewUrl(c.cover.id) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl(c.cover.id, 500)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : null}
            </div>
            <div className="p-4">
              <p className="font-display text-[1.05rem] text-ink">{c.name}</p>
              <p className="mt-0.5 text-xs text-ink-soft">
                {counts[c.slug] ?? 0} product{(counts[c.slug] ?? 0) === 1 ? "" : "s"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
