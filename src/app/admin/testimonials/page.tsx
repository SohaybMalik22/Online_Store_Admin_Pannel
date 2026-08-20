import { list } from "@/lib/repo";
import { COLLECTIONS, type TestimonialInput } from "@/lib/schemas";
import { PageHeader } from "@/components/ui";
import Editor from "./Editor";

export default async function TestimonialsPage() {
  const rows = await list<TestimonialInput>(COLLECTIONS.testimonials);
  return (
    <>
      <PageHeader
        title="Testimonials"
        count={rows.length}
        description="Customer quotes on the home page and About page."
      />
      <Editor rows={rows.map((r) => ({ ...r, _id: r._id }))} />
    </>
  );
}
