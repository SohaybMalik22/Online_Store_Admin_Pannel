import { getOne } from "@/lib/repo";
import { COLLECTIONS, type PageContentInput } from "@/lib/schemas";
import { EmptyState } from "@/components/ui";
import PageCopyForm from "./Form";

export default async function PagesPage() {
  const doc = await getOne<PageContentInput>(COLLECTIONS.pageContent, {
    key: "about",
  });
  if (!doc) {
    return (
      <EmptyState
        title="No About page content yet"
        hint="Run npm run seed to import the copy that is currently hardcoded in the storefront."
      />
    );
  }
  const { _id, createdAt, updatedAt, ...initial } = doc;
  return <PageCopyForm initial={initial as PageContentInput} />;
}
