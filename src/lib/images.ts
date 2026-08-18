import type { ImageRef } from "./schemas";

/**
 * Resolve a stored image id to a URL.
 *
 * Numeric ids are the Pexels placeholders the static site shipped with; every
 * new upload is a Cloudinary public_id. Keeping both readable means the catalog
 * can be migrated one product at a time instead of in a single risky sweep.
 */
export function imageUrl(
  ref: ImageRef | string,
  opts: { width?: number; quality?: number } = {},
): string {
  const id = typeof ref === "string" ? ref : ref.id;
  const { width = 1400, quality } = opts;

  if (id.startsWith("http")) return id;

  // Legacy Pexels placeholder.
  if (/^\d+$/.test(id)) {
    return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
  }

  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloud) return "";

  // f_auto lets Cloudinary pick AVIF/WebP per browser at their edge, so we
  // never pay for the encode ourselves — this is why the storefront can turn
  // next/image's optimizer off entirely.
  const t = [`w_${width}`, "c_limit", "f_auto", `q_${quality ?? "auto"}`].join(",");
  return `https://res.cloudinary.com/${cloud}/image/upload/${t}/${id}`;
}

export function isCloudinary(ref: ImageRef | string): boolean {
  const id = typeof ref === "string" ? ref : ref.id;
  return !id.startsWith("http") && !/^\d+$/.test(id);
}
