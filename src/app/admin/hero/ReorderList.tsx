"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { reorderDocs } from "@/lib/actions";
import { previewUrl } from "@/lib/images";
import { Badge, Button } from "@/components/ui";

type Slide = {
  _id: string;
  eyebrow: string;
  title: string;
  published: boolean;
  image: { id: string; alt: string };
};

/**
 * Carousel order matters — slide one is what every first-time visitor sees, so
 * it is reorderable here rather than being an `order` number buried in a form.
 */
export default function ReorderList({ slides }: { slides: Slide[] }) {
  const router = useRouter();
  const [items, setItems] = useState(slides);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function move(from: number, to: number) {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [row] = next.splice(from, 1);
    next.splice(to, 0, row);
    setItems(next);
    setBusy(true);
    const res = await reorderDocs(
      "heroSlides",
      next.map((s) => s._id),
    );
    setBusy(false);
    setNotice(res.ok ? (res.warning ?? "Order saved.") : res.error);
    router.refresh();
  }

  return (
    <>
      <ul className="overflow-hidden rounded-xl border border-stone-200/90 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
        {items.map((s, i) => (
          <li
            key={s._id}
            className="flex items-center gap-4 border-b border-stone-100 px-4 py-3 last:border-0"
          >
            <span className="w-5 shrink-0 text-center text-sm font-semibold tabular-nums text-stone-400">
              {i + 1}
            </span>
            <div className="h-12 w-20 shrink-0 overflow-hidden rounded-md bg-stone-200">
              {previewUrl(s.image.id) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl(s.image.id, 200)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-stone-900">
                {s.title.split("\n")[0]}
              </p>
              <p className="truncate text-xs text-stone-500">{s.eyebrow}</p>
            </div>
            {!s.published && <Badge tone="muted">Hidden</Badge>}
            <div className="flex shrink-0 items-center gap-1">
              <Button size="sm" disabled={busy || i === 0} onClick={() => move(i, i - 1)} aria-label="Move up">
                ↑
              </Button>
              <Button
                size="sm"
                disabled={busy || i === items.length - 1}
                onClick={() => move(i, i + 1)}
                aria-label="Move down"
              >
                ↓
              </Button>
              <Link href={`/admin/hero/${s._id}`}>
                <Button size="sm">Edit</Button>
              </Link>
            </div>
          </li>
        ))}
      </ul>
      {notice && <p className="mt-3 text-sm text-amber-700">{notice}</p>}
    </>
  );
}
