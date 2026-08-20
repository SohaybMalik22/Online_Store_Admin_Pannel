import { getOne } from "@/lib/repo";
import { COLLECTIONS, type SettingsInput } from "@/lib/schemas";
import { EmptyState } from "@/components/ui";
import SettingsForm from "./Form";

export default async function SettingsPage() {
  const doc = await getOne<SettingsInput>(COLLECTIONS.settings, {});
  if (!doc) {
    return (
      <EmptyState
        title="No settings document yet"
        hint="Run npm run seed to create it from the storefront's original values."
      />
    );
  }
  const { _id, createdAt, updatedAt, ...initial } = doc;
  return <SettingsForm initial={initial as SettingsInput} />;
}
