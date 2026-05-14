# Fruitful Vines Schools Website

Public website for Fruitful Vines Schools / Fruitful Vines Comprehensive College. <br> [https://fruitfulvineschools.org](https://fruitfulvineschools.org)

## What’s in this repo

- Public marketing site pages
- Admissions flow and public contact endpoints
- Notion-backed blog
- SEO metadata, sitemap, robots, and JSON-LD
- Cloudflare R2-backed site media

## Stack

- Next.js App Router
- React
- TypeScript
- Bun
- Notion API for blog content
- Cloudflare R2 for site assets

## Local development

```bash
bun install
bun run dev
```

App runs with the existing environment variables in `.env`.

## Validation

```bash
bunx tsc --noEmit
bun run lint
bun run build
```

## Blog CMS

The blog is managed in Notion.

Key behavior:

- Posts are fetched from Notion
- `Thumbnail` Files & media is used for blog cards and article hero images
- ISR plus webhook/manual revalidation keeps content fresh without redeploying

Relevant docs:

- `docs/blog/IMPLEMENTATION_CHECKLIST.md`
- `docs/blog/NOTION_SCHEMA.md`
- `docs/blog/NOTION_SETUP.md`
- `docs/blog/PUBLISHING_WORKFLOW.md`
- `docs/blog/IMAGE_WORKFLOW_R2.md`
- `docs/blog/DELETE_BLOG_POSTS.md`
- `docs/blog/VERCEL_DEPLOYMENT.md`

Required blog environment variables:

```bash
NOTION_API_KEY=ntn_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_BLOG_DATA_SOURCE_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_BLOG_DATABASE_ID=
NOTION_WEBHOOK_VERIFICATION_TOKEN=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
BLOG_REVALIDATE_SECRET=replace-with-random-secret
```

## Site media

Site images are served from Cloudflare R2 through:

`https://site.media.fruitfulvineschools.org`

Main variables:

```env
NEXT_PUBLIC_R2_URL=https://site.media.fruitfulvineschools.org
R2_ACCOUNT_ID=your-cloudflare-account-id
R2_ACCESS_KEY_ID=your-access-key-id
R2_SECRET_ACCESS_KEY=your-secret-key
R2_PUBLIC_URL=https://site.media.fruitfulvineschools.org
R2_ENDPOINT=https://{account-id}.r2.cloudflarestorage.com
```

Behavior:

- Local dev can fall back to `/public/assets/site/` when `NEXT_PUBLIC_R2_URL` is not set
- Production should use the R2 CDN URLs

Asset references are managed in:

- `src/lib/media/assetLinks.ts`

## Deployment

Deployment occurs automatically to Vercel with the required Notion and R2 environment variables configured.

