import Link from "next/link";
import { list } from "@/lib/repo";
import { COLLECTIONS, type CategoryInput, type ProductInput } from "@/lib/schemas";
import { PageHeader } from "@/components/ui";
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
        title="Categories"
        count={categories.length}
        description="The three collections. Products are filed under these."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c._id}
            href={`/admin/categories/${c._id}`}
            className="group overflow-hidden rounded-xl border border-stone-200/90 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-shadow hover:shadow-md"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-stone-200">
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
              <p className="text-sm font-medium text-stone-900">{c.name}</p>
              <p className="mt-0.5 text-xs text-stone-500">
                {counts[c.slug] ?? 0} product{(counts[c.slug] ?? 0) === 1 ? "" : "s"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
