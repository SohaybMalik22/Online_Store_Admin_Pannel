/**
 * One-time migration: the static arrays the storefront shipped with become
 * MongoDB documents. Idempotent — every write is an upsert keyed on the natural
 * key, so re-running it will not duplicate or clobber later admin edits to
 * fields it does not own.
 *
 * Usage: npm run seed            (add --force to overwrite existing docs)
 */
import { readFileSync } from "node:fs";
import { MongoClient } from "mongodb";

function loadEnv() {
  try {
    for (const line of readFileSync(".env.local", "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
    }
  } catch {
    console.error("No .env.local found — copy .env.local.example first.");
    process.exit(1);
  }
}
loadEnv();

const FORCE = process.argv.includes("--force");
/** Validate the transform against the schemas without touching Atlas. */
const DRY = process.argv.includes("--dry-run");
const uri = process.env.MONGODB_URI;
if (!DRY && (!uri || uri.includes("USER:PASSWORD"))) {
  console.error(
    "MONGODB_URI is not set to a real cluster in .env.local.\n" +
      "Atlas → Connect → Drivers, then paste the string in.\n" +
      "Or run `npm run seed -- --dry-run` to validate the data first.",
  );
  process.exit(1);
}

const { products, categories } = await import("./seed-data/products.ts");
const { site, heroSlides, usps, testimonials, productCopy } = await import(
  "./seed-data/site.ts"
);
const S = await import("../src/lib/schemas.ts");

const img = (id: string, alt: string, position = "50% 50%") => ({
  id,
  alt,
  position,
});

const client = DRY
  ? null
  : new MongoClient(uri!, { serverSelectionTimeoutMS: 10000 });
if (client) await client.connect();
const db = client?.db(process.env.MONGODB_DB || "sonia_zari") ?? null;
console.log(
  DRY ? "DRY RUN — validating only, nothing written\n" : `connected → ${db!.databaseName}\n`,
);

/** Which zod schema guards each collection. settings/pageContent are keyed. */
const SCHEMA_FOR: Record<string, { parse: (v: unknown) => unknown }> = {
  categories: S.categoryInput,
  products: S.productInput,
  heroSlides: S.heroSlideInput,
  usps: S.uspInput,
  testimonials: S.testimonialInput,
  settings: S.settingsInput,
  pageContent: S.pageContentInput,
};
let invalid = 0;

/** Upsert on a natural key; without --force, existing docs are left alone. */
async function upsert(
  collection: string,
  key: Record<string, unknown>,
  doc: Record<string, unknown>,
) {
  // Every document is schema-checked before it can reach the database, so a
  // drift between these arrays and schemas.ts fails loudly here rather than
  // surfacing as a blank field on the storefront weeks later.
  const schema = SCHEMA_FOR[collection];
  if (schema) {
    try {
      schema.parse(doc);
    } catch (err) {
      invalid++;
      const issues = (err as { issues?: { path: unknown[]; message: string }[] })
        .issues;
      console.error(
        `  ✗ ${collection} ${JSON.stringify(key)}\n` +
          (issues ?? [])
            .map((i) => `      ${i.path.join(".")}: ${i.message}`)
            .join("\n"),
      );
      return "invalid";
    }
  }
  if (DRY) return "valid";

  const existing = await db!.collection(collection).findOne(key);
  if (existing && !FORCE) return "skipped";
  const now = new Date();
  await db!.collection(collection).updateOne(
    key,
    {
      $set: { ...doc, updatedAt: now },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );
  return existing ? "updated" : "inserted";
}

function tally(results: string[], label: string) {
  const counts = results.reduce<Record<string, number>>((acc, r) => {
    acc[r] = (acc[r] || 0) + 1;
    return acc;
  }, {});
  console.log(
    `${label.padEnd(14)} ${Object.entries(counts)
      .map(([k, v]) => `${v} ${k}`)
      .join(", ")}`,
  );
}

/* ------------------------------------------------------------- categories */
tally(
  await Promise.all(
    categories.map((c, i) =>
      upsert(
        "categories",
        { slug: c.slug },
        {
          slug: c.slug,
          name: c.name,
          short: c.short,
          blurb: c.blurb,
          intro: c.intro,
          cover: img(c.cover, `${c.name} collection`, c.coverPosition),
          order: i,
        },
      ),
    ),
  ),
  "categories",
);

/* --------------------------------------------------------------- products */
tally(
  await Promise.all(
    products.map((p, i) =>
      upsert(
        "products",
        { slug: p.slug },
        {
          slug: p.slug,
          name: p.name,
          category: p.category,
          tagline: p.tagline,
          description: p.description,
          fabric: p.fabric,
          care: p.care,
          work: p.work,
          pieces: p.pieces,
          colors: p.colors,
          images: p.images.map((id, n) =>
            img(id, n === 0 ? p.name : `${p.name} — view ${n + 1}`),
          ),
          isNew: p.isNew ?? false,
          featured: p.featured ?? false,
          published: true,
          order: i,
        },
      ),
    ),
  ),
  "products",
);

/* ------------------------------------------------------------ hero slides */
tally(
  await Promise.all(
    heroSlides.map((s, i) =>
      upsert(
        "heroSlides",
        { order: i },
        {
          image: img(s.image, s.alt, s.position),
          eyebrow: s.eyebrow,
          title: s.title,
          subtitle: s.subtitle,
          ctaLabel: s.ctaLabel,
          ctaHref: s.ctaHref,
          published: true,
          order: i,
        },
      ),
    ),
  ),
  "heroSlides",
);

/* ------------------------------------------------------------------- usps */
tally(
  await Promise.all(
    usps.map((u, i) =>
      upsert("usps", { title: u.title }, { ...u, order: i }),
    ),
  ),
  "usps",
);

/* ----------------------------------------------------------- testimonials */
tally(
  await Promise.all(
    testimonials.map((t, i) =>
      upsert(
        "testimonials",
        { name: t.name, quote: t.quote },
        { ...t, published: true, order: i },
      ),
    ),
  ),
  "testimonials",
);

/* --------------------------------------------------------------- settings */
tally(
  [
    await upsert(
      "settings",
      { _id: "settings" as unknown as never },
      {
        name: site.name,
        fullName: site.fullName,
        tagline: site.tagline,
        intro: site.intro,
        phone: site.phone,
        whatsapp: site.whatsapp,
        email: site.email,
        address: { ...site.address },
        hours: site.hours.map((h) => ({ ...h })),
        socials: site.socials.map((s) => ({ ...s })),
        instagramHandle: site.instagramHandle,
        productCopy: {
          disclaimer: productCopy.disclaimer,
          deliveryTime: [...productCopy.deliveryTime],
          weCareForYou: [...productCopy.weCareForYou],
        },
      },
    ),
  ],
  "settings",
);

/* ----------------------------------------------------------- page content */
tally(
  [
    await upsert(
      "pageContent",
      { key: "about" },
      {
        key: "about",
        eyebrow: "Since 2004",
        title: "Two Hands, One Pair Of Shears",
        intro: site.intro,
        blocks: [
          {
            heading: "It started with one sewing machine and a borrowed room.",
            body:
              `${site.fullName} opened in 2004 with a single machine, a roll of raw silk and a stubborn belief that a garment should be cut for the person standing in front of you — not for an average.\n\n` +
              "Twenty-two years later the room is bigger and there are more machines, but the rule has not changed. Every bridal we make is made once. Every hem is finished by hand. If a piece does not fall right on you, it goes back on the table until it does.\n\n" +
              "This website is a window into that room. Nothing here is for sale online — it is here so you know what is on the rack before you make the trip.",
          },
          {
            heading: "Measurements, In Inches",
            body:
              "A starting point only. Come in and we will take your measure properly — first alteration is always on us.",
          },
        ],
        images: [
          img("27817081", "At work in the Sonia Zari studio", "50% 14%"),
        ],
        sizeChart: [
          ["Size", "Bust", "Waist", "Hip"],
          ["XS", "32", "25", "35"],
          ["S", "34", "27", "37"],
          ["M", "36", "29", "39"],
          ["L", "38", "31", "41"],
          ["XL", "40", "33", "43"],
        ],
      },
    ),
  ],
  "pageContent",
);

/* -------------------------------------------------------------- indexes ---
   Storefront queries: by slug, by category, featured rail, ordered lists.  */
if (!DRY) {
console.log("\nindexes:");
await db!.collection("products").createIndex({ slug: 1 }, { unique: true });
await db!.collection("products").createIndex({ category: 1, published: 1, order: 1 });
await db!.collection("products").createIndex({ featured: 1, published: 1 });
await db!.collection("categories").createIndex({ slug: 1 }, { unique: true });
await db!.collection("heroSlides").createIndex({ order: 1 });
await db!.collection("usps").createIndex({ order: 1 });
await db!.collection("testimonials").createIndex({ order: 1 });
await db!.collection("pageContent").createIndex({ key: 1 }, { unique: true });
console.log("  created");
}

if (invalid > 0) {
  console.error(`\n${invalid} document(s) failed schema validation — nothing safe to ship.`);
  await client?.close();
  process.exit(1);
}
console.log(
  DRY
    ? "\ndry run clean — every document matches schemas.ts"
    : FORCE
      ? "\ndone (--force: existing docs overwritten)"
      : "\ndone",
);
await client?.close();
