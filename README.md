# Fruitful Vines Schools Website

This repository contains the public marketing website and blog.

## Includes

- Public pages (`/`, `/about`, `/academics`, `/admissions`, `/events`, `/facilities`, `/faq`, `/schools`, `/team`, `/contact`)
- Blog pages and blog API (`/blog`, `/blog/[slug]`, `/api/notion/posts`)
- Dummy portal route at `/portal` with a work-in-progress message

## Excludes

- Auth, portal dashboards, admin dashboards
- R2 uploads, DB-backed portal services, Docker deployment stack

## Run

```bash
bun install
bun run dev
```

## Build

```bash
bun run build
bun run start
```

## Deployment

Deploy this app on Vercel.

## Production Blog CMS

The public blog uses:

- Notion for writing posts.
- Cloudflare R2 for permanent public images.
- Next.js ISR plus optional webhook/manual revalidation so blog updates do not require redeploying the site.

Docs:

- `docs/blog/IMPLEMENTATION_CHECKLIST.md`
- `docs/blog/NOTION_SCHEMA.md`
- `docs/blog/NOTION_SETUP.md`
- `docs/blog/PUBLISHING_WORKFLOW.md`
- `docs/blog/IMAGE_WORKFLOW_R2.md`
- `docs/blog/CLOUDFLARE_R2_SETUP.md`
- `docs/blog/DELETE_BLOG_POSTS.md`
- `docs/blog/VERCEL_DEPLOYMENT.md`

Required Vercel environment variables:

```bash
NOTION_API_KEY=ntn_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_BLOG_DATA_SOURCE_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
# Use only if the current SDK/API setup still needs the older database query path.
NOTION_BLOG_DATABASE_ID=
NOTION_WEBHOOK_VERIFICATION_TOKEN=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
BLOG_REVALIDATE_SECRET=replace-with-random-secret
R2_PUBLIC_URL=https://media.fruitfulvineschools.org
R2_ACCOUNT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
R2_ACCESS_KEY_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
R2_SECRET_ACCESS_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
R2_BUCKET_NAME=fruitfulvines-storage
```

Setup summary:

1. Create the Notion database `School Blog / News` using the exact schema in `docs/blog/NOTION_SCHEMA.md`.
2. Create a Notion internal integration and share the original database with it.
3. Configure the Cloudflare R2 bucket and public custom media domain.
4. Add the environment variables in Vercel.
5. Configure a Notion webhook pointing to `/api/notion/webhook`.
6. Store the webhook verification token in `NOTION_WEBHOOK_VERIFICATION_TOKEN`.
7. Use `/api/notion/validate?secret=...` to inspect published post issues.
8. Use `POST /api/blog/revalidate?secret=...` for emergency manual refresh.

## Media Hosting & CDN Configuration

### Overview
All site media assets are served from a Cloudflare R2 bucket via custom domain **`site.media.fruitfulvineschools.org`** for site assets and **`media.fruitfulvineschools.org`** for blog content. This provides fast, globally distributed image delivery.

### Environment Variables
Add these to your `.env` file:

```env
# R2 CDN configuration for site images
NEXT_PUBLIC_R2_URL=https://site.media.fruitfulvineschools.org

# R2 API credentials (for migration scripts only, not deployed)
R2_ACCOUNT_ID=your-cloudflare-account-id
R2_ACCESS_KEY_ID=your-access-key-id
R2_SECRET_ACCESS_KEY=your-secret-key
R2_PUBLIC_URL=https://site.media.fruitfulvineschools.org
R2_ENDPOINT=https://{account-id}.r2.cloudflarestorage.com
```

### How It Works
- **Development (no `NEXT_PUBLIC_R2_URL`)**: Images are served locally from `/public/assets/site/`
- **Production (with `NEXT_PUBLIC_R2_URL`)**: All images are served from the R2 CDN with automatic fallback to local assets if the environment variable is not set

### Asset Organization
Images in R2 are organized by type:
- **Gallery**: `site/gallery/{category}/g-{number}.webp`
  - Activities (images 1–6): `activities/g-01.webp` through `g-06.webp`
  - School (images 7–20): `school/g-01.webp` through `g-14.webp`
  - Sports (images 21–27): `sport/g-01.webp`, `g-02.webp`, `g-13.webp`, `g-14.webp`, `g-15.webp`, `g-16.webp`, `g-23.webp`
- **Logos**: `site/logos/`
- **Home section**: `site/home/`
- **Programs**: `site/programs/`
- **Team**: `site/team/`
- **About**: `site/about/`
- **Shared**: `site/shared/`
- **Events**: `site/events/`
- **Portal**: `site/portal/`

### Image URL Resolution
The `r2()` helper function in `src/lib/media/assetLinks.ts` automatically constructs URLs:

```typescript
function r2(sitePath: string): string {
  return R2_BASE ? `${R2_BASE}/site/${sitePath}` : `/assets/site/${sitePath}`;
}
```

Example: `r2("logos/Fruitful-Logo-2-300x240.webp")` → `https://site.media.fruitfulvineschools.org/site/logos/Fruitful-Logo-2-300x240.webp` (or `/assets/site/logos/...` in dev)

### Uploading New Assets to R2
1. Add images to the appropriate folder in `public/assets/site/`
2. Update `src/lib/media/assetLinks.ts` to reference the new images using the `r2()` helper
3. To upload to R2, use the migration script:
   ```bash
   bun migration/website-r2-media/scripts/migrate-website-media.ts --upload-only
   ```
   Requires `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `R2_PUBLIC_URL` in your environment.

### Image Optimization
Next.js automatically optimizes images on the first request. Device sizes are capped at 1920px (set in `next.config.ts`) to prevent expensive 4K image processing in development.

Remote image patterns in `next.config.ts` allow optimization for:
- Notion images (blog content)
- Unsplash (external references)
- `media.fruitfulvineschools.org` (blog images)
- Dynamically configured R2 domain (from `R2_PUBLIC_URL`)
