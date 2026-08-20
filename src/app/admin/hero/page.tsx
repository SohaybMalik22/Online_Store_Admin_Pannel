import Link from "next/link";
import { list } from "@/lib/repo";
import { COLLECTIONS, type HeroSlideInput } from "@/lib/schemas";
import { Button, EmptyState, PageHeader } from "@/components/ui";
import ReorderList from "./ReorderList";

export default async function HeroPage() {
  const slides = await list<HeroSlideInput>(COLLECTIONS.heroSlides);

  return (
    <>
      <PageHeader
        title="Carousel"
        count={slides.length}
        description="The rotating hero at the top of the home page. Slide one is seen first."
      >
        <Link href="/admin/hero/new">
          <Button variant="primary">New slide</Button>
        </Link>
      </PageHeader>

      {slides.length === 0 ? (
        <EmptyState
          title="No slides yet"
          hint="The home page hero needs at least one slide."
          action={
            <Link href="/admin/hero/new">
              <Button variant="primary">New slide</Button>
            </Link>
          }
        />
      ) : (
        <ReorderList
          slides={slides.map((s) => ({
            _id: s._id,
            eyebrow: s.eyebrow,
            title: s.title,
            published: s.published,
            image: { id: s.image.id, alt: s.image.alt },
          }))}
        />
      )}
    </>
  );
}
