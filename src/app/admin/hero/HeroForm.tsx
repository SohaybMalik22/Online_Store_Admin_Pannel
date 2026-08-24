"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveHeroSlide, deleteHeroSlide } from "@/lib/actions";
import type { HeroSlideInput } from "@/lib/schemas";
import { ImageOneField } from "@/components/ImageField";
import {
  Button,
  Card,
  Input,
  PageHeader,
  SaveBar,
  Textarea,
  Toggle,
} from "@/components/ui";

const BLANK: HeroSlideInput = {
  image: { id: "", alt: "", position: "50% 50%" },
  eyebrow: "",
  title: "",
  subtitle: "",
  ctaLabel: "Explore",
  ctaHref: "/collection/formal",
  published: true,
  order: 0,
};

export default function HeroForm({
  id,
  initial,
  nextOrder,
}: {
  id: string | null;
  initial: HeroSlideInput | null;
  nextOrder: number;
}) {
  const router = useRouter();
  const [form, setForm] = useState<HeroSlideInput>({
    ...BLANK,
    order: nextOrder,
    ...(initial ?? {}),
  });
  const [dirty, setDirty] = useState(id === null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});

  function set<K extends keyof HeroSlideInput>(k: K, v: HeroSlideInput[K]) {
    setForm((f) => ({ ...f, [k]: v }));
    setDirty(true);
    setNotice(null);
  }

  async function submit() {
    setBusy(true);
    setError(null);
    setErrs({});
    const res = await saveHeroSlide(id, form);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      setErrs(res.fieldErrors ?? {});
      return;
    }
    setDirty(false);
    setNotice(res.warning ?? "Saved — the storefront has been refreshed.");
    if (!id && res.id) router.replace(`/admin/hero/${res.id}`);
    else router.refresh();
  }

  async function destroy() {
    if (!id) return;
    if (!confirm("Delete this slide?")) return;
    setBusy(true);
    const res = await deleteHeroSlide(id);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    router.push("/admin/hero");
  }

  return (
    <>
      <PageHeader
        title={id ? "Edit slide" : "New slide"}
        description="Shown in the rotating carousel at the top of the home page."
      >
        <Button onClick={() => router.push("/admin/hero")}>Back</Button>
      </PageHeader>

      <div className="max-w-3xl space-y-5">
        <Card title="Photo">
          <ImageOneField
            label=""
            hint="Full-bleed and very large on screen — use the highest quality photo you have."
            value={form.image}
            onChange={(v) => set("image", v)}
          />
        </Card>

        <Card title="Wording">
          <div className="space-y-4">
            <Input
              label="Eyebrow"
              hint="Small line above the headline, e.g. New Collection 2026"
              value={form.eyebrow}
              error={errs.eyebrow}
              onChange={(e) => set("eyebrow", e.target.value)}
            />
            <Textarea
              label="Headline"
              rows={2}
              hint="Line breaks are kept exactly as you type them."
              value={form.title}
              error={errs.title}
              onChange={(e) => set("title", e.target.value)}
            />
            <Textarea
              label="Subtitle"
              rows={2}
              value={form.subtitle}
              error={errs.subtitle}
              onChange={(e) => set("subtitle", e.target.value)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Button label"
                value={form.ctaLabel}
                error={errs.ctaLabel}
                onChange={(e) => set("ctaLabel", e.target.value)}
              />
              <Input
                label="Button link"
                hint="e.g. /collection/bridal"
                value={form.ctaHref}
                error={errs.ctaHref}
                onChange={(e) => set("ctaHref", e.target.value)}
              />
            </div>
          </div>
        </Card>

        <Card title="Visibility">
          <Toggle
            label="Published"
            hint="Turn off to pull the slide out of the carousel."
            checked={form.published}
            onChange={(v) => set("published", v)}
          />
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
