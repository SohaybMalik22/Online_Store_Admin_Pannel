"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveSettings } from "@/lib/actions";
import type { SettingsInput } from "@/lib/schemas";
import {
  Button,
  Card,
  Input,
  PageHeader,
  SaveBar,
  Textarea,
} from "@/components/ui";

export default function SettingsForm({ initial }: { initial: SettingsInput }) {
  const router = useRouter();
  const [form, setForm] = useState<SettingsInput>(initial);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});

  function set<K extends keyof SettingsInput>(k: K, v: SettingsInput[K]) {
    setForm((f) => ({ ...f, [k]: v }));
    setDirty(true);
    setNotice(null);
  }

  async function submit() {
    setBusy(true);
    setError(null);
    setErrs({});
    const res = await saveSettings(form);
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
      <PageHeader
        title="Contact & socials"
        description="Used by the header, footer, contact page and every WhatsApp link."
      />

      <div className="max-w-3xl space-y-5">
        <Card title="Identity">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Short name"
              value={form.name}
              error={errs.name}
              onChange={(e) => set("name", e.target.value)}
            />
            <Input
              label="Full name"
              value={form.fullName}
              error={errs.fullName}
              onChange={(e) => set("fullName", e.target.value)}
            />
          </div>
          <div className="mt-4 space-y-4">
            <Input
              label="Tagline"
              value={form.tagline}
              error={errs.tagline}
              onChange={(e) => set("tagline", e.target.value)}
            />
            <Textarea
              label="Intro"
              rows={3}
              hint="Used on the About page header and in metadata."
              value={form.intro}
              error={errs.intro}
              onChange={(e) => set("intro", e.target.value)}
            />
          </div>
        </Card>

        <Card title="Reaching you">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Phone"
              hint="As displayed; the tel: link is derived from it."
              value={form.phone}
              error={errs.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
            <Input
              label="WhatsApp"
              hint="As displayed; the wa.me link is derived from it."
              value={form.whatsapp}
              error={errs.whatsapp}
              onChange={(e) => set("whatsapp", e.target.value)}
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              error={errs.email}
              onChange={(e) => set("email", e.target.value)}
            />
            <Input
              label="Instagram handle"
              value={form.instagramHandle}
              error={errs.instagramHandle}
              onChange={(e) => set("instagramHandle", e.target.value)}
            />
          </div>
        </Card>

        <Card title="Address">
          <div className="space-y-4">
            <Input
              label="Line 1"
              value={form.address.line1}
              error={errs["address.line1"]}
              onChange={(e) =>
                set("address", { ...form.address, line1: e.target.value })
              }
            />
            <Input
              label="Line 2"
              value={form.address.line2}
              error={errs["address.line2"]}
              onChange={(e) =>
                set("address", { ...form.address, line2: e.target.value })
              }
            />
            <Input
              label="Google Maps link"
              value={form.address.mapsHref}
              error={errs["address.mapsHref"]}
              onChange={(e) =>
                set("address", { ...form.address, mapsHref: e.target.value })
              }
            />
          </div>
        </Card>

        <Card title="Opening hours">
          <ul className="space-y-2">
            {form.hours.map((h, i) => (
              <li key={i} className="flex gap-2">
                <input
                  value={h.days}
                  placeholder="Monday — Saturday"
                  onChange={(e) =>
                    set(
                      "hours",
                      form.hours.map((v, n) =>
                        n === i ? { ...v, days: e.target.value } : v,
                      ),
                    )
                  }
                  className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
                />
                <input
                  value={h.time}
                  placeholder="12:00 pm — 9:00 pm"
                  onChange={(e) =>
                    set(
                      "hours",
                      form.hours.map((v, n) =>
                        n === i ? { ...v, time: e.target.value } : v,
                      ),
                    )
                  }
                  className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
                />
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => set("hours", form.hours.filter((_, n) => n !== i))}
                  aria-label="Remove row"
                >
                  ×
                </Button>
              </li>
            ))}
          </ul>
          <Button
            size="sm"
            className="mt-2"
            onClick={() => set("hours", [...form.hours, { days: "", time: "" }])}
          >
            Add row
          </Button>
        </Card>

        <Card title="Social links">
          <ul className="space-y-2">
            {form.socials.map((s, i) => (
              <li key={i} className="flex gap-2">
                <input
                  value={s.label}
                  placeholder="Instagram"
                  onChange={(e) =>
                    set(
                      "socials",
                      form.socials.map((v, n) =>
                        n === i ? { ...v, label: e.target.value } : v,
                      ),
                    )
                  }
                  className="w-32 shrink-0 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
                />
                <input
                  value={s.href}
                  placeholder="https://instagram.com/…"
                  onChange={(e) =>
                    set(
                      "socials",
                      form.socials.map((v, n) =>
                        n === i ? { ...v, href: e.target.value } : v,
                      ),
                    )
                  }
                  className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
                />
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() =>
                    set("socials", form.socials.filter((_, n) => n !== i))
                  }
                  aria-label="Remove link"
                >
                  ×
                </Button>
              </li>
            ))}
          </ul>
          {errs.socials && (
            <p className="mt-1.5 text-xs font-medium text-red-600">{errs.socials}</p>
          )}
          <Button
            size="sm"
            className="mt-2"
            onClick={() => set("socials", [...form.socials, { label: "", href: "" }])}
          >
            Add link
          </Button>
        </Card>

        <Card
          title="Product page sections"
          description="The accordion under every product. Same wording on all of them."
        >
          <div className="space-y-5">
            <Textarea
              label="Disclaimer"
              rows={3}
              value={form.productCopy.disclaimer}
              onChange={(e) =>
                set("productCopy", {
                  ...form.productCopy,
                  disclaimer: e.target.value,
                })
              }
            />
            <ParagraphList
              label="Delivery Time"
              hint="Nothing ships — this is about collection and stitching timelines."
              values={form.productCopy.deliveryTime}
              onChange={(v) =>
                set("productCopy", { ...form.productCopy, deliveryTime: v })
              }
            />
            <ParagraphList
              label="We Care For You"
              hint="Alterations, repairs, anything you promise the customer."
              values={form.productCopy.weCareForYou}
              onChange={(v) =>
                set("productCopy", { ...form.productCopy, weCareForYou: v })
              }
            />
          </div>
        </Card>
      </div>

      <SaveBar dirty={dirty} busy={busy} error={error} notice={notice} onSave={submit} />
    </>
  );
}

/** A list of paragraphs — each entry renders as its own <p> on the storefront. */
function ParagraphList({
  label,
  hint,
  values,
  onChange,
}: {
  label: string;
  hint: string;
  values: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <div>
      <p className="text-[0.8rem] font-medium text-ink">{label}</p>
      <p className="mt-0.5 text-xs text-ink-soft">{hint}</p>
      <ul className="mt-1.5 space-y-2">
        {values.map((v, i) => (
          <li key={i} className="flex gap-2">
            <textarea
              rows={2}
              value={v}
              onChange={(e) =>
                onChange(values.map((x, n) => (n === i ? e.target.value : x)))
              }
              className="min-w-0 flex-1 resize-y rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
            />
            <Button
              size="sm"
              variant="danger"
              onClick={() => onChange(values.filter((_, n) => n !== i))}
              aria-label="Remove paragraph"
            >
              ×
            </Button>
          </li>
        ))}
      </ul>
      <Button size="sm" className="mt-2" onClick={() => onChange([...values, ""])}>
        Add paragraph
      </Button>
    </div>
  );
}
