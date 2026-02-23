# Fruitful Vines Schools Website

This repository contains the public marketing website and blog.

## Includes

- Public pages (`/`, `/about`, `/academics`, `/admissions`, `/events`, `/facilities`, `/faq`, `/schools`, `/team`, `/contact`)
- Blog pages and blog API (`/blog`, `/blog/[slug]`, `/api/notion/posts`)
- Dummy portal route at `/portal` with a work-in-progress message

## Excludes

- Auth, portal dashboards, admin dashboards
- R2 uploads, DB-backed portal services, Docker deployment stack

Those are now hosted in:
`/Users/david/codes-and-scripts/projects/websites/fruitful-vines-schools-portal`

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
