"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  COLLECTIONS,
  categoryInput,
  heroSlideInput,
  pageContentInput,
  productInput,
  settingsInput,
  testimonialInput,
  uspInput,
} from "./schemas";
import * as repo from "./repo";
import { pingStorefront } from "./revalidate";
import { deleteImage } from "./cloudinary";

export type ActionResult =
  | { ok: true; id?: string; warning?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** Turn a ZodError into per-field messages the forms can render inline. */
function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Every entity follows the same save shape, so this does the whole job. */
async function save(
  collection: string,
  schema: z.ZodType,
  id: string | null,
  raw: unknown,
  paths: string[],
): Promise<ActionResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Some fields need fixing",
      fieldErrors: fieldErrors(parsed.error),
    };
  }
  const data = parsed.data as Record<string, unknown>;

  // Slugs are the storefront's URLs, so a collision would shadow a live page.
  if (typeof data.slug === "string") {
    if (await repo.slugTaken(collection, data.slug, id ?? undefined)) {
      return {
        ok: false,
        error: "That slug is already used",
        fieldErrors: { slug: "Already used by another entry" },
      };
    }
  }

  let savedId = id;
  if (id) {
    const found = await repo.update(collection, id, data);
    if (!found) return { ok: false, error: "That entry no longer exists" };
  } else {
    savedId = await repo.insert(collection, data);
  }

  for (const p of paths) revalidatePath(p);
  const warning = await pingStorefront(paths);
  return { ok: true, id: savedId ?? undefined, warning: warning ?? undefined };
}

async function destroy(
  collection: string,
  id: string,
  paths: string[],
): Promise<ActionResult> {
  const found = await repo.remove(collection, id);
  if (!found) return { ok: false, error: "That entry no longer exists" };
  for (const p of paths) revalidatePath(p);
  const warning = await pingStorefront(paths);
  return { ok: true, warning: warning ?? undefined };
}

/* ---------------------------------------------------------------- products */

export async function saveProduct(id: string | null, raw: unknown) {
  return save(COLLECTIONS.products, productInput, id, raw, [
    "/admin/products",
    "/",
  ]);
}
export async function deleteProduct(id: string) {
  return destroy(COLLECTIONS.products, id, ["/admin/products", "/"]);
}

/* -------------------------------------------------------------- categories */

export async function saveCategory(id: string | null, raw: unknown) {
  return save(COLLECTIONS.categories, categoryInput, id, raw, [
    "/admin/categories",
    "/admin",
    "/",
  ]);
}

/**
 * Refuses while products still point at the slug. Deleting anyway would leave
 * them filed under a collection that no longer exists — invisible on the
 * storefront and hard to find in the admin.
 */
export async function deleteCategory(id: string): Promise<ActionResult> {
  const category = await repo.getById<{ slug: string; name: string }>(
    COLLECTIONS.categories,
    id,
  );
  if (!category) return { ok: false, error: "That category no longer exists" };

  const inUse = await repo.countWhere(COLLECTIONS.products, {
    category: category.slug,
  });
  if (inUse > 0) {
    return {
      ok: false,
      error: `${inUse} product${inUse === 1 ? "" : "s"} still in "${category.name}" — move them to another collection first`,
    };
  }
  return destroy(COLLECTIONS.categories, id, ["/admin/categories", "/admin", "/"]);
}

/* ------------------------------------------------------------ hero slides */

export async function saveHeroSlide(id: string | null, raw: unknown) {
  return save(COLLECTIONS.heroSlides, heroSlideInput, id, raw, ["/admin/hero", "/"]);
}
export async function deleteHeroSlide(id: string) {
  return destroy(COLLECTIONS.heroSlides, id, ["/admin/hero", "/"]);
}

/* ----------------------------------------------------------- testimonials */

export async function saveTestimonial(id: string | null, raw: unknown) {
  return save(COLLECTIONS.testimonials, testimonialInput, id, raw, [
    "/admin/testimonials",
    "/",
  ]);
}
export async function deleteTestimonial(id: string) {
  return destroy(COLLECTIONS.testimonials, id, ["/admin/testimonials", "/"]);
}

/* ------------------------------------------------------------------- usps */

export async function saveUsp(id: string | null, raw: unknown) {
  return save(COLLECTIONS.usps, uspInput, id, raw, ["/admin/usps", "/"]);
}
export async function deleteUsp(id: string) {
  return destroy(COLLECTIONS.usps, id, ["/admin/usps", "/"]);
}

/* --------------------------------------------------------------- settings */

export async function saveSettings(raw: unknown): Promise<ActionResult> {
  const parsed = settingsInput.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Some fields need fixing",
      fieldErrors: fieldErrors(parsed.error),
    };
  }
  await repo.saveSingleton(
    COLLECTIONS.settings,
    { _id: "settings" as unknown as never },
    parsed.data,
  );
  revalidatePath("/admin/settings");
  const warning = await pingStorefront(["/"]);
  return { ok: true, warning: warning ?? undefined };
}

/* ----------------------------------------------------------- page content */

export async function savePageContent(raw: unknown): Promise<ActionResult> {
  const parsed = pageContentInput.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Some fields need fixing",
      fieldErrors: fieldErrors(parsed.error),
    };
  }
  await repo.saveSingleton(
    COLLECTIONS.pageContent,
    { key: parsed.data.key },
    parsed.data,
  );
  revalidatePath("/admin/pages");
  const warning = await pingStorefront([`/${parsed.data.key}`]);
  return { ok: true, warning: warning ?? undefined };
}

/* --------------------------------------------------------------- ordering */

export async function reorderDocs(collection: string, ids: string[]) {
  const allowed: string[] = Object.values(COLLECTIONS);
  if (!allowed.includes(collection)) {
    return { ok: false as const, error: "Unknown collection" };
  }
  await repo.reorder(collection, ids);
  revalidatePath("/admin");
  const warning = await pingStorefront(["/"]);
  return { ok: true as const, warning: warning ?? undefined };
}

/* ------------------------------------------------------------------ images */

/** Drop an image from Cloudinary once nothing references it any more. */
export async function deleteCloudinaryImage(publicId: string): Promise<ActionResult> {
  try {
    await deleteImage(publicId);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not delete the image",
    };
  }
}
