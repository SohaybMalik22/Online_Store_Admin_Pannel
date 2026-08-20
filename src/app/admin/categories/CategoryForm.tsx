"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveCategory } from "@/lib/actions";
import type { CategoryInput } from "@/lib/schemas";
import { ImageOneField } from "@/components/ImageField";
import { Button, Card, Input, PageHeader, SaveBar, Textarea } from "@/components/ui";

export default function CategoryForm({
  id,
  initial,
}: {
  id: string;
  initial: CategoryInput;
}) {
  const router = useRouter();
  const [form, setForm] = useState<CategoryInput>(initial);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});

  function set<K extends keyof CategoryInput>(k: K, v: CategoryInput[K]) {
    setForm((f) => ({ ...f, [k]: v }));
    setDirty(true);
    setNotice(null);
  }

  async function submit() {
    setBusy(true);
    setError(null);
    setErrs({});
    const res = await saveCategory(id, form);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      setErrs(res.fieldErrors ?? {});
      return;
    }
    setDirty(false);
    setNotice(res.warning ?? "Saved — the storefront has been refreshed.");
    router.refresh();
  }

  return (
    <>
      <PageHeader title={form.name} description={`/collection/${form.slug}`}>
        <Button onClick={() => router.push("/admin/categories")}>Back</Button>
      </PageHeader>

      <div className="space-y-5">
        <Card title="Cover photo" description="Shown on the home page category cards.">
          <ImageOneField label="" value={form.cover} onChange={(v) => set("cover", v)} />
        </Card>

        <Card title="Wording">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Name"
                value={form.name}
                error={errs.name}
                onChange={(e) => set("name", e.target.value)}
              />
              <Input
                label="Short label"
                hint="Used where space is tight."
                value={form.short}
                error={errs.short}
                onChange={(e) => set("short", e.target.value)}
              />
            </div>
            <Textarea
              label="Blurb"
              rows={2}
              hint="One or two lines on the home page card."
              value={form.blurb}
              error={errs.blurb}
              onChange={(e) => set("blurb", e.target.value)}
            />
            <Textarea
              label="Intro"
              rows={3}
              hint="Longer copy at the top of the collection page."
              value={form.intro}
              error={errs.intro}
              onChange={(e) => set("intro", e.target.value)}
            />
          </div>
        </Card>

        <Card title="Slug">
          <p className="text-sm text-stone-500">
            <code className="rounded bg-stone-100 px-1.5 py-0.5 text-stone-700">
              {form.slug}
            </code>{" "}
            is fixed — the storefront routes and every product&rsquo;s category
            field point at it.
          </p>
        </Card>
      </div>

      <SaveBar dirty={dirty} busy={busy} error={error} notice={notice} onSave={submit} />
    </>
  );
}
