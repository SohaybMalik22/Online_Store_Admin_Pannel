"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveTestimonial, deleteTestimonial } from "@/lib/actions";
import type { TestimonialInput } from "@/lib/schemas";
import { Button, Card, Input, Textarea, Toggle } from "@/components/ui";

type Row = TestimonialInput & { _id: string };

/** One card per testimonial, each saving on its own — no page-wide save. */
function Item({ row, onGone }: { row: Row | null; onGone?: () => void }) {
  const router = useRouter();
  const isNew = row === null;
  const [form, setForm] = useState<TestimonialInput>(
    row ?? { quote: "", name: "", detail: "", published: true, order: 99 },
  );
  const [dirty, setDirty] = useState(isNew);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  function set<K extends keyof TestimonialInput>(k: K, v: TestimonialInput[K]) {
    setForm((f) => ({ ...f, [k]: v }));
    setDirty(true);
    setMsg(null);
  }

  async function submit() {
    setBusy(true);
    const res = await saveTestimonial(row?._id ?? null, form);
    setBusy(false);
    if (!res.ok) return setMsg({ kind: "err", text: res.error });
    setDirty(false);
    setMsg({ kind: "ok", text: res.warning ?? "Saved." });
    if (isNew) onGone?.();
    router.refresh();
  }

  async function destroy() {
    if (!row) return;
    if (!confirm(`Delete the quote from ${row.name}?`)) return;
    setBusy(true);
    const res = await deleteTestimonial(row._id);
    setBusy(false);
    if (!res.ok) return setMsg({ kind: "err", text: res.error });
    router.refresh();
  }

  return (
    <Card>
      <div className="space-y-3.5">
        <Textarea
          label="Quote"
          rows={3}
          value={form.quote}
          onChange={(e) => set("quote", e.target.value)}
        />
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Input
            label="Name"
            hint="e.g. Hira A."
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
          />
          <Input
            label="Detail"
            hint="e.g. Bridal, Lahore"
            value={form.detail}
            onChange={(e) => set("detail", e.target.value)}
          />
        </div>
        <Toggle
          label="Published"
          checked={form.published}
          onChange={(v) => set("published", v)}
        />
        <div className="flex items-center gap-2 pt-1">
          <Button variant="primary" size="sm" onClick={submit} disabled={busy || !dirty}>
            {busy ? "Saving…" : isNew ? "Add" : dirty ? "Save" : "Saved"}
          </Button>
          {isNew ? (
            <Button size="sm" onClick={onGone} disabled={busy}>
              Cancel
            </Button>
          ) : (
            <Button size="sm" variant="danger" onClick={destroy} disabled={busy}>
              Delete
            </Button>
          )}
          {msg && (
            <span
              className={`text-xs ${msg.kind === "ok" ? "text-emerald-700" : "text-red-600"}`}
            >
              {msg.text}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function Editor({ rows }: { rows: Row[] }) {
  const [adding, setAdding] = useState(false);
  return (
    <div className="max-w-3xl space-y-4">
      {rows.map((r) => (
        <Item key={r._id} row={r} />
      ))}
      {adding && <Item row={null} onGone={() => setAdding(false)} />}
      {!adding && (
        <Button variant="primary" onClick={() => setAdding(true)}>
          Add testimonial
        </Button>
      )}
    </div>
  );
}
