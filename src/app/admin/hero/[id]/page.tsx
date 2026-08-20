import { notFound } from "next/navigation";
import { getById } from "@/lib/repo";
import { COLLECTIONS, type HeroSlideInput } from "@/lib/schemas";
import HeroForm from "../HeroForm";

export default async function EditHeroPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const doc = await getById<HeroSlideInput>(COLLECTIONS.heroSlides, id);
  if (!doc) notFound();
  const { _id, createdAt, updatedAt, ...initial } = doc;
  return <HeroForm id={_id} initial={initial as HeroSlideInput} nextOrder={0} />;
}
