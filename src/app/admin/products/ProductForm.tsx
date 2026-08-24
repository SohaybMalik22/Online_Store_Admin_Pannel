"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveProduct, deleteProduct } from "@/lib/actions";
import type { ProductInput, CategorySlug } from "@/lib/schemas";
import { ImageListField } from "@/components/ImageField";
import {
  Button,
  Card,
  Input,
  PageHeader,
  SaveBar,
  Select,
  StringList,
  Textarea,
  Toggle,
} from "@/components/ui";

const BLANK: ProductInput = {
  slug: "",
  name: "",
  category: "formal",
  tagline: "",
  description: "",
  fabric: "",
  care: "",
  work: [],
  pieces: "",
  colors: [],
  images: [],
  isNew: true,
  featured: false,
  published: true,
  order: 0,
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function ProductForm({
  id,
  initial,
  categories,
}: {
  id: string | null;
  initial: ProductInput | null;
  categories: { slug: CategorySlug; name: string }[];
}) {
  const router = useRouter();
  /**
   * Merged over a complete blank rather than used directly: a document stored
   * before a schema change can be missing fields this form renders, and reading
   * `undefined.length` in a list input takes the whole page down. Defaults win
   * only where the document has nothing to say.
   */
  const [form, setForm] = useState<ProductInput>({
    ...BLANK,
    ...(initial ?? {}),
  });
  const [dirty, setDirty] = useState(id === null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});

  function set<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
    setNotice(null);
  }

  async function submit() {
    setBusy(true);
    setError(null);
    setNotice(null);
    setErrs({});
    const res = await saveProduct(id, form);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      setErrs(res.fieldErrors ?? {});
      return;
    }
    setDirty(false);
    setNotice(res.warning ?? "Saved — the storefront has been refreshed.");
    if (!id && res.id) router.replace(`/admin/products/${res.id}`);
    else router.refresh();
  }

  async function destroy() {
    if (!id) return;
    if (!confirm(`Delete "${form.name}"? This cannot be undone.`)) return;
    setBusy(true);
    const res = await deleteProduct(id);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    router.push("/admin/products");
  }

  return (
    <>
      <PageHeader
        title={id ? form.name || "Untitled product" : "New product"}
        description={
          id ? `/product/${form.slug}` : "It goes live as soon as you save it."
        }
      >
        <Button onClick={() => router.push("/admin/products")}>Back</Button>
      </PageHeader>

      <div className="max-w-3xl space-y-5">
        <Card title="Basics">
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
                  // Only auto-fill the slug while creating — changing it later
                  // would break a URL the storefront has already published.
                  slug: id ? f.slug : slugify(name),
                }));
                setDirty(true);
              }}
            />
            <Input
              label="Slug"
              hint="The storefront URL. Changing this breaks existing links."
              value={form.slug}
              error={errs.slug}
              onChange={(e) => set("slug", e.target.value)}
            />
            <Select
              label="Category"
              value={form.category}
              error={errs.category}
              onChange={(e) => set("category", e.target.value as CategorySlug)}
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Input
              label="Tagline"
              hint="One line, shown on the product card."
              value={form.tagline}
              error={errs.tagline}
              onChange={(e) => set("tagline", e.target.value)}
            />
          </div>
          <div className="mt-4">
            <Textarea
              label="Description"
              rows={4}
              value={form.description}
              error={errs.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>
        </Card>

        <Card title="Photos" description="The first photo is the cover.">
          <ImageListField
            label=""
            values={form.images}
            onChange={(v) => set("images", v)}
          />
        </Card>

        <Card title="The garment">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Fabric"
              value={form.fabric}
              error={errs.fabric}
              onChange={(e) => set("fabric", e.target.value)}
            />
            <Input
              label="Pieces"
              hint="e.g. Three piece — shirt, trouser, dupatta"
              value={form.pieces}
              error={errs.pieces}
              onChange={(e) => set("pieces", e.target.value)}
            />
          </div>
          <div className="mt-4 space-y-4">
            <Textarea
              label="Care"
              rows={2}
              value={form.care}
              error={errs.care}
              onChange={(e) => set("care", e.target.value)}
            />
            <StringList
              label="Design details"
              hint="Rendered as the bullet list under Product Details on the storefront."
              values={form.work}
              onChange={(v) => set("work", v)}
            />
            <ColorList
              values={form.colors}
              onChange={(v) => set("colors", v)}
            />
          </div>
        </Card>

        <Card title="Visibility">
          <div className="space-y-3.5">
            <Toggle
              label="Published"
              hint="Turn off to hide it from the storefront without deleting it."
              checked={form.published}
              onChange={(v) => set("published", v)}
            />
            <Toggle
              label="Featured"
              hint="Appears in the featured rail on the home page."
              checked={form.featured}
              onChange={(v) => set("featured", v)}
            />
            <Toggle
              label="Mark as new"
              hint="Shows a New badge on the card."
              checked={form.isNew}
              onChange={(v) => set("isNew", v)}
            />
          </div>
        </Card>
      </div>

      <SaveBar
        dirty={dirty}
        busy={busy}
        error={error}
        notice={notice}
        onSave={submit}
      >
        {id && (
          <Button variant="danger" onClick={destroy} disabled={busy}>
            Delete
          </Button>
        )}
      </SaveBar>
    </>
  );
}

/* Colour swatches need a name and a hex, so they get their own small editor. */
function ColorList({
  values,
  onChange,
}: {
  values: { name: string; hex: string }[];
  onChange: (v: { name: string; hex: string }[]) => void;
}) {
  return (
    <div>
      <p className="text-[0.8rem] font-medium text-ink">Colours</p>
      <ul className="mt-1.5 space-y-1.5">
        {values.map((c, i) => (
          <li key={i} className="flex items-center gap-2">
            <input
              type="color"
              value={/^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : "#000000"}
              onChange={(e) =>
                onChange(
                  values.map((v, n) =>
                    n === i ? { ...v, hex: e.target.value } : v,
                  ),
                )
              }
              aria-label={`Colour for ${c.name || "swatch"}`}
              className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-line bg-white p-0.5"
            />
            <input
              value={c.name}
              placeholder="Colour name"
              onChange={(e) =>
                onChange(
                  values.map((v, n) =>
                    n === i ? { ...v, name: e.target.value } : v,
                  ),
                )
              }
              className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
            />
            <input
              value={c.hex}
              placeholder="#rrggbb"
              onChange={(e) =>
                onChange(
                  values.map((v, n) =>
                    n === i ? { ...v, hex: e.target.value } : v,
                  ),
                )
              }
              className="w-28 shrink-0 rounded-lg border border-line px-3 py-2 font-mono text-[0.8rem] outline-none focus:border-gold"
            />
            <Button
              size="sm"
              variant="danger"
              onClick={() => onChange(values.filter((_, n) => n !== i))}
              aria-label="Remove colour"
            >
              ×
            </Button>
          </li>
        ))}
      </ul>
      <Button
        size="sm"
        className="mt-2"
        onClick={() => onChange([...values, { name: "", hex: "#000000" }])}
      >
        Add colour
      </Button>
    </div>
  );
}
