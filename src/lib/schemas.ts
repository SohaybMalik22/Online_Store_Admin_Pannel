import { z } from "zod";

/**
 * The shape of everything the boutique owns. This file is the contract between
 * the admin (which writes) and the storefront (which reads) — keep the two
 * copies identical, or the storefront will render fields the admin never set.
 */

/* ------------------------------------------------------------------ images */

/**
 * An image is stored as a bare id. Numeric ids are legacy Pexels placeholders
 * from the static build; everything else is a Cloudinary public_id. Resolving
 * that split lives in `imageUrl()` so a half-migrated catalog still renders.
 */
export const imageRef = z.object({
  id: z.string().min(1),
  alt: z.string().default(""),
  /** object-position, so a face or neckline survives the crop. */
  position: z.string().default("50% 50%"),
  /** The untouched phone photo, kept so a bad generation can be redone. */
  sourceId: z.string().optional(),
});
export type ImageRef = z.infer<typeof imageRef>;

/* ---------------------------------------------------------------- products */

/**
 * A free-form slug, not a fixed enum — the owner adds and renames collections
 * from the admin, so hardcoding the original three would make that impossible.
 * Products reference a category by this slug.
 */
export const categorySlug = z
  .string()
  .min(1)
  .regex(/^[a-z0-9-]+$/, "lowercase letters, numbers and dashes only");
export type CategorySlug = z.infer<typeof categorySlug>;

export const colorSwatch = z.object({
  name: z.string().min(1),
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "must be a #rrggbb hex colour"),
});

export const productInput = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "lowercase letters, numbers and dashes only"),
  name: z.string().min(1),
  category: categorySlug,
  tagline: z.string().min(1),
  description: z.string().min(1),
  fabric: z.string().min(1),
  care: z.string().min(1),
  work: z.array(z.string().min(1)).default([]),
  pieces: z.string().min(1),
  colors: z.array(colorSwatch).default([]),
  images: z.array(imageRef).default([]),
  isNew: z.boolean().default(false),
  featured: z.boolean().default(false),
  /** Hidden from the storefront without being deleted. */
  published: z.boolean().default(true),
  /** Manual ordering within a category; lower sorts first. */
  order: z.number().int().default(0),
});
export type ProductInput = z.infer<typeof productInput>;

/* -------------------------------------------------------------- categories */

export const categoryInput = z.object({
  slug: categorySlug,
  name: z.string().min(1),
  short: z.string().min(1),
  blurb: z.string().min(1),
  intro: z.string().min(1),
  cover: imageRef,
  order: z.number().int().default(0),
});
export type CategoryInput = z.infer<typeof categoryInput>;

/* ------------------------------------------------------------ hero carousel */

export const heroSlideInput = z.object({
  image: imageRef,
  eyebrow: z.string().min(1),
  /** Newlines are meaningful — the storefront renders whitespace-pre-line. */
  title: z.string().min(1),
  subtitle: z.string().min(1),
  ctaLabel: z.string().min(1),
  ctaHref: z.string().min(1),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
});
export type HeroSlideInput = z.infer<typeof heroSlideInput>;

/* ---------------------------------------------------- usps & testimonials */

export const uspInput = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  order: z.number().int().default(0),
});
export type UspInput = z.infer<typeof uspInput>;

export const testimonialInput = z.object({
  quote: z.string().min(1),
  name: z.string().min(1),
  detail: z.string().min(1),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
});
export type TestimonialInput = z.infer<typeof testimonialInput>;

/* ------------------------------------------------------------- settings ---
   One document, always _id: "settings". Everything the footer, header and
   contact page read.                                                       */

export const settingsInput = z.object({
  name: z.string().min(1),
  fullName: z.string().min(1),
  tagline: z.string().min(1),
  intro: z.string().min(1),
  phone: z.string().min(1),
  whatsapp: z.string().min(1),
  email: z.string().email(),
  address: z.object({
    line1: z.string().min(1),
    line2: z.string().min(1),
    mapsHref: z.string().url(),
  }),
  hours: z
    .array(z.object({ days: z.string().min(1), time: z.string().min(1) }))
    .default([]),
  socials: z
    .array(z.object({ label: z.string().min(1), href: z.string().url() }))
    .default([]),
  instagramHandle: z.string().min(1),
  /**
   * Product-page accordion copy. Identical on every piece, so it is edited once
   * here rather than on all 24 products.
   */
  productCopy: z
    .object({
      disclaimer: z.string().default(""),
      deliveryTime: z.array(z.string().min(1)).default([]),
      weCareForYou: z.array(z.string().min(1)).default([]),
    })
    .default({ disclaimer: "", deliveryTime: [], weCareForYou: [] }),
});
export type SettingsInput = z.infer<typeof settingsInput>;

/* --------------------------------------------------------- page content ---
   Free-form copy for the About page, which was hardcoded in the storefront. */

export const pageContentInput = z.object({
  /** Route key: "about" | "contact". */
  key: z.string().min(1),
  eyebrow: z.string().default(""),
  title: z.string().min(1),
  intro: z.string().default(""),
  /** Ordered prose blocks, each with an optional heading. */
  blocks: z
    .array(
      z.object({
        heading: z.string().default(""),
        body: z.string().min(1),
      }),
    )
    .default([]),
  images: z.array(imageRef).default([]),
  /** About page size chart: rows of [size, bust, waist, hip]. */
  sizeChart: z.array(z.array(z.string())).default([]),
});
export type PageContentInput = z.infer<typeof pageContentInput>;

/* ------------------------------------------------------------ collections */

export const COLLECTIONS = {
  products: "products",
  categories: "categories",
  heroSlides: "heroSlides",
  usps: "usps",
  testimonials: "testimonials",
  settings: "settings",
  pageContent: "pageContent",
} as const;
