import { list } from "@/lib/repo";
import { COLLECTIONS, type CategoryInput } from "@/lib/schemas";
import ProductForm from "../ProductForm";

export default async function NewProductPage() {
  const categories = await list<CategoryInput>(COLLECTIONS.categories);
  return (
    <ProductForm
      id={null}
      initial={null}
      categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
    />
  );
}
