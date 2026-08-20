"use client";

import { useRef, useState } from "react";
import type { ImageRef } from "@/lib/schemas";
import { previewUrl } from "@/lib/images";
import { Button, Field } from "./ui";

type UploadState = { busy: boolean; error: string | null; note: string | null };

function useUploader() {
  const [state, setState] = useState<UploadState>({
    busy: false,
    error: null,
    note: null,
  });

  async function upload(file: File): Promise<ImageRef | null> {
    setState({ busy: true, error: null, note: null });
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) {
        setState({ busy: false, error: data.error ?? "Upload failed", note: null });
        return null;
      }
      setState({ busy: false, error: null, note: data.note ?? null });
      return {
        id: data.id,
        alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        position: "50% 50%",
        ...(data.sourceId ? { sourceId: data.sourceId } : {}),
      };
    } catch {
      setState({ busy: false, error: "Network error during upload", note: null });
      return null;
    }
  }

  return { ...state, upload };
}

function Thumb({ id, alt }: { id: string; alt: string }) {
  const url = previewUrl(id);
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      loading="lazy"
      className="h-full w-full object-cover"
    />
  ) : (
    <div className="grid h-full w-full place-items-center bg-stone-100 px-2 text-center text-[0.65rem] leading-tight text-stone-400">
      Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME to preview
    </div>
  );
}

/* --------------------------------------------------- multiple images ------ */

export function ImageListField({
  label,
  hint,
  values,
  onChange,
}: {
  label: string;
  hint?: string;
  values: ImageRef[];
  onChange: (v: ImageRef[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { busy, error, note, upload } = useUploader();

  async function pick(files: FileList | null) {
    if (!files) return;
    const added: ImageRef[] = [];
    for (const file of Array.from(files)) {
      const ref = await upload(file);
      if (ref) added.push(ref);
    }
    if (added.length) onChange([...values, ...added]);
    if (input.current) input.current.value = "";
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= values.length) return;
    const next = [...values];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  }

  function patch(i: number, part: Partial<ImageRef>) {
    onChange(values.map((v, n) => (n === i ? { ...v, ...part } : v)));
  }

  return (
    <Field label={label} hint={hint}>
      <ul className="space-y-2.5">
        {values.map((img, i) => (
          <li
            key={`${img.id}-${i}`}
            className="flex gap-3 rounded-lg border border-stone-200 bg-stone-50/60 p-2.5"
          >
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-md bg-stone-200">
              <Thumb id={img.id} alt={img.alt} />
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                {i === 0 && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-amber-800">
                    Cover
                  </span>
                )}
                <code className="truncate text-[0.7rem] text-stone-400">{img.id}</code>
              </div>
              <input
                value={img.alt}
                onChange={(e) => patch(i, { alt: e.target.value })}
                placeholder="Describe the photo (for screen readers and SEO)"
                className="w-full rounded-md border border-stone-300 bg-white px-2 py-1 text-[0.8rem] outline-none focus:border-amber-600"
              />
              <input
                value={img.position}
                onChange={(e) => patch(i, { position: e.target.value })}
                placeholder="50% 50%"
                title="object-position — shifts the crop so a face or neckline survives"
                className="w-28 rounded-md border border-stone-300 bg-white px-2 py-1 text-[0.8rem] outline-none focus:border-amber-600"
              />
            </div>

            <div className="flex shrink-0 flex-col gap-1">
              <Button
                size="sm"
                onClick={() => move(i, i - 1)}
                disabled={i === 0}
                aria-label="Move up"
              >
                ↑
              </Button>
              <Button
                size="sm"
                onClick={() => move(i, i + 1)}
                disabled={i === values.length - 1}
                aria-label="Move down"
              >
                ↓
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => onChange(values.filter((_, n) => n !== i))}
                aria-label="Remove image"
              >
                ×
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-2.5 flex items-center gap-3">
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          onChange={(e) => pick(e.target.files)}
          className="hidden"
        />
        <Button onClick={() => input.current?.click()} disabled={busy}>
          {busy ? "Uploading…" : "Upload photos"}
        </Button>
        {values.length === 0 && (
          <span className="text-xs text-stone-500">
            The first image is used as the cover.
          </span>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-2 rounded-md bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
      {note && (
        <p className="mt-2 rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800">
          {note}
        </p>
      )}
    </Field>
  );
}

/* ------------------------------------------------------ single image ------ */

export function ImageOneField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: ImageRef;
  onChange: (v: ImageRef) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { busy, error, upload } = useUploader();

  return (
    <Field label={label} hint={hint}>
      <div className="flex gap-3 rounded-lg border border-stone-200 bg-stone-50/60 p-2.5">
        <div className="h-28 w-24 shrink-0 overflow-hidden rounded-md bg-stone-200">
          <Thumb id={value.id} alt={value.alt} />
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <input
            value={value.alt}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
            placeholder="Describe the photo"
            className="w-full rounded-md border border-stone-300 bg-white px-2 py-1 text-[0.8rem] outline-none focus:border-amber-600"
          />
          <input
            value={value.position}
            onChange={(e) => onChange({ ...value, position: e.target.value })}
            placeholder="50% 50%"
            title="object-position — shifts the crop"
            className="w-28 rounded-md border border-stone-300 bg-white px-2 py-1 text-[0.8rem] outline-none focus:border-amber-600"
          />
          <div className="flex items-center gap-2 pt-0.5">
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const ref = await upload(file);
                if (ref) onChange({ ...ref, alt: value.alt || ref.alt });
                if (input.current) input.current.value = "";
              }}
              className="hidden"
            />
            <Button size="sm" onClick={() => input.current?.click()} disabled={busy}>
              {busy ? "Uploading…" : value.id ? "Replace" : "Upload"}
            </Button>
            <code className="truncate text-[0.7rem] text-stone-400">{value.id}</code>
          </div>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 rounded-md bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </Field>
  );
}
