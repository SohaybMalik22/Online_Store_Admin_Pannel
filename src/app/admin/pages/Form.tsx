"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { savePageContent } from "@/lib/actions";
import type { PageContentInput } from "@/lib/schemas";
import { ImageListField } from "@/components/ImageField";
import {
  Button,
  Card,
  Input,
  PageHeader,
  SaveBar,
  Textarea,
} from "@/components/ui";

export default function PageCopyForm({ initial }: { initial: PageContentInput }) {
  const router = useRouter();
  const [form, setForm] = useState<PageContentInput>(initial);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function set<K extends keyof PageContentInput>(k: K, v: PageContentInput[K]) {
    setForm((f) => ({ ...f, [k]: v }));
    setDirty(true);
    setNotice(null);
  }

  async function submit() {
    setBusy(true);
    setError(null);
    const res = await savePageContent(form);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setDirty(false);
    setNotice(res.warning ?? "Saved — the storefront has been refreshed.");
    router.refresh();
  }

  return (
    <>
      <PageHeader title="About page" description="/about" />

      <div className="space-y-5">
        <Card title="Header">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Eyebrow"
                hint="e.g. Since 2004"
                value={form.eyebrow}
                onChange={(e) => set("eyebrow", e.target.value)}
              />
              <Input
                label="Title"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
              />
            </div>
            <Textarea
              label="Intro"
              rows={3}
              value={form.intro}
              onChange={(e) => set("intro", e.target.value)}
            />
          </div>
        </Card>

        <Card title="Photos">
          <ImageListField
            label=""
            values={form.images}
            onChange={(v) => set("images", v)}
          />
        </Card>

        <Card title="Sections" description="Each block is a heading with prose under it.">
          <ul className="space-y-4">
            {form.blocks.map((b, i) => (
              <li key={i} className="rounded-lg border border-stone-200 bg-stone-50/60 p-3.5">
                <div className="space-y-3">
                  <Input
                    label="Heading"
                    value={b.heading}
                    onChange={(e) =>
                      set(
                        "blocks",
                        form.blocks.map((v, n) =>
                          n === i ? { ...v, heading: e.target.value } : v,
                        ),
                      )
                    }
                  />
                  <Textarea
                    label="Body"
                    rows={5}
                    hint="Leave a blank line between paragraphs."
                    value={b.body}
                    onChange={(e) =>
                      set(
                        "blocks",
                        form.blocks.map((v, n) =>
                          n === i ? { ...v, body: e.target.value } : v,
                        ),
                      )
                    }
                  />
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      set("blocks", form.blocks.filter((_, n) => n !== i))
                    }
                  >
                    Remove section
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <Button
            size="sm"
            className="mt-3"
            onClick={() => set("blocks", [...form.blocks, { heading: "", body: "" }])}
          >
            Add section
          </Button>
        </Card>

        <Card title="Size chart" description="First row is the header.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[26rem] border-collapse">
              <tbody>
                {form.sizeChart.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) => (
                      <td key={c} className="p-0.5">
                        <input
                          value={cell}
                          onChange={(e) =>
                            set(
                              "sizeChart",
                              form.sizeChart.map((rr, rn) =>
                                rn === r
                                  ? rr.map((cc, cn) => (cn === c ? e.target.value : cc))
                                  : rr,
                              ),
                            )
                          }
                          className={`w-full rounded-md border border-stone-300 px-2 py-1.5 text-sm outline-none focus:border-amber-600 ${
                            r === 0 ? "bg-stone-100 font-medium" : "bg-white"
                          }`}
                        />
                      </td>
                    ))}
                    <td className="p-0.5">
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() =>
                          set("sizeChart", form.sizeChart.filter((_, n) => n !== r))
                        }
                        aria-label="Remove row"
                      >
                        ×
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button
            size="sm"
            className="mt-2"
            onClick={() =>
              set("sizeChart", [
                ...form.sizeChart,
                new Array(form.sizeChart[0]?.length || 4).fill(""),
              ])
            }
          >
            Add row
          </Button>
        </Card>
      </div>

      <SaveBar dirty={dirty} busy={busy} error={error} notice={notice} onSave={submit} />
    </>
  );
}
