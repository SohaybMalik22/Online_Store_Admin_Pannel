import { notFound } from "next/navigation";
import { getById } from "@/lib/repo";
import { COLLECTIONS, type CategoryInput } from "@/lib/schemas";
import CategoryForm from "../CategoryForm";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const doc = await getById<CategoryInput>(COLLECTIONS.categories, id);
  if (!doc) notFound();
  const { _id, createdAt, updatedAt, ...initial } = doc;
  return <CategoryForm id={_id} initial={initial as CategoryInput} />;
}
