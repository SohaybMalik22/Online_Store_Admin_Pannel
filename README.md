# Sonia Zari — Admin

Content backend for the [storefront](../sonia-zari-boutique). Next 16, MongoDB
Atlas, Cloudinary. The storefront reads the same Atlas database directly; this
app is the only thing that writes to it.

## Setup

```bash
cp .env.local.example .env.local
openssl rand -base64 48                    # → SESSION_SECRET
npm run hash-password -- "your-password"   # → ADMIN_PASSWORD_HASH
```

Then fill in `MONGODB_URI` (Atlas → Connect → Drivers) and the three
`CLOUDINARY_*` values (Cloudinary dashboard → Product Environment Credentials).

Migrate the storefront's original static content into Atlas:

```bash
npm run seed -- --dry-run   # validate against schemas.ts, writes nothing
npm run seed                # upsert; existing documents are left alone
npm run seed -- --force     # overwrite existing documents too
```

```bash
npm run dev                 # http://localhost:3001
```

The overview page shows which of the four setup steps are still outstanding.

## How it fits together

```
admin (this repo) ──writes──┐
                            ▼
                   MongoDB Atlas (M0)
                            ▲
storefront ────────reads────┘

admin ──POST /api/revalidate?secret=…──▶ storefront   (on-demand ISR refresh)
```

Images are uploaded to Cloudinary and referenced by `public_id`. Every
storefront size is derived from that one master by URL (`f_auto,q_auto,w_…`),
so Cloudinary's edge does the encoding rather than Next's optimizer.

`src/lib/schemas.ts` is the contract between the two repos — the storefront
keeps an identical copy. Change one, change both.

## Image pipeline

`IMAGE_PIPELINE` in `.env.local`:

- `passthrough` (current) — the photo uploads to Cloudinary unchanged.
- `gemini` — reserved for the planned step that places the dress on a
  consistent peachy statue before upload. Not implemented yet; setting it today
  falls back to passthrough and says so in the response.

## Auth

One password, hashed with SHA-256 salted by `SESSION_SECRET`, checked against
`ADMIN_PASSWORD_HASH`. Sessions are signed JWTs in an httpOnly cookie, verified
in `src/proxy.ts` before any route renders.

> `proxy.ts`, not `middleware.ts` — Next 16 deprecated the old filename and its
> export name.
# Online_Store_Admin_Pannel
