import { list } from "@/lib/repo";
import { COLLECTIONS, type HeroSlideInput } from "@/lib/schemas";
import HeroForm from "../HeroForm";

export default async function NewHeroPage() {
  // Append to the end of the carousel rather than silently taking slot one.
  const slides = await list<HeroSlideInput>(COLLECTIONS.heroSlides);
  return <HeroForm id={null} initial={null} nextOrder={slides.length} />;
}
