"use client";

import { useRef, useState } from "react";
import type { ImageRef } from "@/lib/schemas";
import { previewUrl } from "@/lib/images";
import { Button, Field } from "./ui";

type UploadState = { busy: boolean; error: string | null; note: string | null };

/**
 * Uploads straight from the browser to Cloudinary using a signature fetched
 * from our own API. The file never touches the deployment, which is what makes
 * multi-megabyte phone photos work at all — a Vercel function rejects bodies
 * over 4.5MB and times out long before a large upload finishes.
 */
function useUploader() {
  const [state, setState] = useState<UploadState>({
    busy: false,
    error: null,
    note: null,
  });

  async function upload(file: File): Promise<ImageRef | null> {
    setState({ busy: true, error: null, note: null });

    const fail = (error: string) => {
      setState({ busy: false, error, note: null });
      return null;
    };

    try {
      const signRes = await fetch("/api/upload/sign", { method: "POST" });
      const sign = await signRes.json();
      if (!signRes.ok) return fail(sign.error ?? "Could not authorise the upload");

      const body = new FormData();
      body.append("file", file);
      body.append("api_key", sign.apiKey);
      body.append("timestamp", String(sign.timestamp));
      body.append("signature", sign.signature);
      body.append("folder", sign.folder);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`,
        { method: "POST", body },
      );
      const data = await res.json();

      if (!res.ok) {
        // Cloudinary is specific about why it refused — pass that through
        // rather than flattening it to "upload failed".
        return fail(data?.error?.message ?? `Cloudinary refused the upload (${res.status})`);
      }

      setState({ busy: false, error: null, note: null });
      return {
        id: data.public_id as string,
        alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        position: "50% 50%",
      };
    } catch {
      return fail("Network error during upload");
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
    <div className="grid h-full w-full place-items-center bg-ivory-deep px-2 text-center text-[0.65rem] leading-tight text-ink-soft/60">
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
  // Same guard as StringList: a stored document may predate this field.
  const list = Array.isArray(values) ? values : [];

  async function pick(files: FileList | null) {
    if (!files) return;
    const added: ImageRef[] = [];
    for (const file of Array.from(files)) {
      const ref = await upload(file);
      if (ref) added.push(ref);
    }
    if (added.length) onChange([...list, ...added]);
    if (input.current) input.current.value = "";
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= list.length) return;
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  }

  function patch(i: number, part: Partial<ImageRef>) {
    onChange(list.map((v, n) => (n === i ? { ...v, ...part } : v)));
  }

  return (
    <Field label={label} hint={hint}>
      <ul className="space-y-2.5">
        {list.map((img, i) => (
          <li
            key={`${img.id}-${i}`}
            className="flex gap-3 rounded-lg border border-line bg-ivory/70 p-2.5"
          >
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-md bg-ivory-deep">
              <Thumb id={img.id} alt={img.alt} />
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                {i === 0 && (
                  <span className="rounded bg-gold-soft/45 px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-[#7a5f12]">
                    Cover
                  </span>
                )}
                <code className="truncate text-[0.7rem] text-ink-soft/60">{img.id}</code>
              </div>
              <input
                value={img.alt}
                onChange={(e) => patch(i, { alt: e.target.value })}
                placeholder="Describe the photo (for screen readers and SEO)"
                className="w-full rounded-md border border-line bg-white px-2 py-1 text-[0.8rem] outline-none focus:border-gold"
              />
              <input
                value={img.position}
                onChange={(e) => patch(i, { position: e.target.value })}
                placeholder="50% 50%"
                title="object-position — shifts the crop so a face or neckline survives"
                className="w-28 rounded-md border border-line bg-white px-2 py-1 text-[0.8rem] outline-none focus:border-gold"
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
                disabled={i === list.length - 1}
                aria-label="Move down"
              >
                ↓
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => onChange(list.filter((_, n) => n !== i))}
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
        {list.length === 0 && (
          <span className="text-xs text-ink-soft">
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
        <p className="mt-2 rounded-md bg-gold-soft/25 px-2.5 py-1.5 text-xs text-[#7a5f12]">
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
      <div className="flex gap-3 rounded-lg border border-line bg-ivory/70 p-2.5">
        <div className="h-28 w-24 shrink-0 overflow-hidden rounded-md bg-ivory-deep">
          <Thumb id={value.id} alt={value.alt} />
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <input
            value={value.alt}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
            placeholder="Describe the photo"
            className="w-full rounded-md border border-line bg-white px-2 py-1 text-[0.8rem] outline-none focus:border-gold"
          />
          <input
            value={value.position}
            onChange={(e) => onChange({ ...value, position: e.target.value })}
            placeholder="50% 50%"
            title="object-position — shifts the crop"
            className="w-28 rounded-md border border-line bg-white px-2 py-1 text-[0.8rem] outline-none focus:border-gold"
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
            <code className="truncate text-[0.7rem] text-ink-soft/60">{value.id}</code>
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
