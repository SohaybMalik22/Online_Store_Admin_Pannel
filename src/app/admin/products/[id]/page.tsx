import { notFound } from "next/navigation";
import { getById, list } from "@/lib/repo";
import { COLLECTIONS, type CategoryInput, type ProductInput } from "@/lib/schemas";
import ProductForm from "../ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [doc, categories] = await Promise.all([
    getById<ProductInput>(COLLECTIONS.products, id),
    list<CategoryInput>(COLLECTIONS.categories),
  ]);
  if (!doc) notFound();

  const { _id, createdAt, updatedAt, ...initial } = doc;
  return (
    <ProductForm
      id={_id}
      initial={initial as ProductInput}
      categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
    />
  );
}
