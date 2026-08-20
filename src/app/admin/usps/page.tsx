import { list } from "@/lib/repo";
import { COLLECTIONS, type UspInput } from "@/lib/schemas";
import { PageHeader } from "@/components/ui";
import Editor from "./Editor";

export default async function UspsPage() {
  const rows = await list<UspInput>(COLLECTIONS.usps);
  return (
    <>
      <PageHeader
        title="Why us"
        count={rows.length}
        description="The strip of selling points on the home and About pages."
      />
      <Editor rows={rows.map((r) => ({ ...r, _id: r._id }))} />
    </>
  );
}
