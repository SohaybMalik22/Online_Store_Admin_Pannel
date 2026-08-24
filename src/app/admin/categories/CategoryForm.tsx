"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveCategory, deleteCategory } from "@/lib/actions";
import type { CategoryInput } from "@/lib/schemas";
import { ImageOneField } from "@/components/ImageField";
import { Button, Card, Input, PageHeader, SaveBar, Textarea } from "@/components/ui";

const BLANK: CategoryInput = {
  slug: "",
  name: "",
  short: "",
  blurb: "",
  intro: "",
  cover: { id: "", alt: "", position: "50% 50%" },
  order: 99,
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function CategoryForm({
  id,
  initial,
}: {
  id: string | null;
  initial: CategoryInput | null;
}) {
  const router = useRouter();
  const [form, setForm] = useState<CategoryInput>({
    ...BLANK,
    ...(initial ?? {}),
  });
  const [dirty, setDirty] = useState(id === null);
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
    if (!id && res.id) router.replace(`/admin/categories/${res.id}`);
    else router.refresh();
  }

  async function destroy() {
    if (!id) return;
    if (!confirm(`Delete the "${form.name}" collection?`)) return;
    setBusy(true);
    setError(null);
    const res = await deleteCategory(id);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    router.push("/admin/categories");
  }

  return (
    <>
      <PageHeader
        title={id ? form.name || "Untitled collection" : "New collection"}
        description={form.slug ? `/collection/${form.slug}` : "Pick a name to start."}
      >
        <Button onClick={() => router.push("/admin/categories")}>Back</Button>
      </PageHeader>

      <div className="max-w-3xl space-y-5">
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
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((f) => ({
                    ...f,
                    name,
                    // Only while creating — changing a live slug would break
                    // /collection/<slug> and orphan every product filed there.
                    slug: id ? f.slug : slugify(name),
                  }));
                  setDirty(true);
                }}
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
          <p className="text-sm text-ink-soft">
            <code className="rounded bg-ivory-deep px-1.5 py-0.5 text-ink">
              {form.slug}
            </code>{" "}
            is fixed — the storefront routes and every product&rsquo;s category
            field point at it.
          </p>
        </Card>
      </div>

      <SaveBar dirty={dirty} busy={busy} error={error} notice={notice} onSave={submit}>
        {id && (
          <Button variant="danger" onClick={destroy} disabled={busy}>
            Delete
          </Button>
        )}
      </SaveBar>
    </>
  );
}
