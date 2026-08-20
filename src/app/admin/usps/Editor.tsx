"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveUsp, deleteUsp } from "@/lib/actions";
import type { UspInput } from "@/lib/schemas";
import { Button, Card, Input, Textarea } from "@/components/ui";

type Row = UspInput & { _id: string };

function Item({ row, onGone }: { row: Row | null; onGone?: () => void }) {
  const router = useRouter();
  const isNew = row === null;
  const [form, setForm] = useState<UspInput>(
    row ?? { title: "", body: "", order: 99 },
  );
  const [dirty, setDirty] = useState(isNew);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function submit() {
    setBusy(true);
    const res = await saveUsp(row?._id ?? null, form);
    setBusy(false);
    if (!res.ok) return setMsg({ kind: "err", text: res.error });
    setDirty(false);
    setMsg({ kind: "ok", text: res.warning ?? "Saved." });
    if (isNew) onGone?.();
    router.refresh();
  }

  async function destroy() {
    if (!row) return;
    if (!confirm(`Delete "${row.title}"?`)) return;
    setBusy(true);
    const res = await deleteUsp(row._id);
    setBusy(false);
    if (!res.ok) return setMsg({ kind: "err", text: res.error });
    router.refresh();
  }

  return (
    <Card>
      <div className="space-y-3.5">
        <Input
          label="Title"
          hint="e.g. Hand-Finished"
          value={form.title}
          onChange={(e) => {
            setForm((f) => ({ ...f, title: e.target.value }));
            setDirty(true);
            setMsg(null);
          }}
        />
        <Textarea
          label="Body"
          rows={2}
          value={form.body}
          onChange={(e) => {
            setForm((f) => ({ ...f, body: e.target.value }));
            setDirty(true);
            setMsg(null);
          }}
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
          Add reason
        </Button>
      )}
    </div>
  );
}
