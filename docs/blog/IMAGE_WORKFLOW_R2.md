# Cloudflare R2 Image Workflow

Use Cloudflare R2 for production blog images. Notion stores the public image URL, but the image itself lives in R2.

## Folder Convention

Use this pattern:

```text
blog/YYYY/MM/post-slug/thumbnail.webp
blog/YYYY/MM/post-slug/image-01.webp
```

Example:

```text
blog/2026/05/admission-open-2026/thumbnail.webp
```

## Image Sizes

- Thumbnail: `1200x675`.
- Article images: maximum width `1600px`.
- Preferred format: `.webp`.
- Use clear file names such as `thumbnail.webp`, `students-in-class.webp`, or `award-presentation.webp`.

## Upload Steps For Maintainers

1. Open Cloudflare.
2. Go to R2.
3. Open the school blog media bucket.
4. Upload the image into the correct folder.
5. Copy the public URL from the configured custom domain.
6. Paste the URL into the Notion `Thumbnail URL` property.
7. For article images, paste the same R2 public URL into the Notion page body as an image.

Production URLs should look like:

```text
https://media.fruitfulvinesschools.com/blog/2026/05/admission-open-2026/thumbnail.webp
```

## Important Rules

- Do not use temporary Notion-uploaded image URLs for production thumbnails.
- Do not use private R2 URLs.
- Use the custom media domain, not a dashboard-only URL.
- If a thumbnail is missing, the website uses the default branded image, but the validation endpoint reports a warning.

## Developer Setup

Set:

```text
R2_PUBLIC_URL=https://media.fruitfulvineschools.org
```

The Next.js image config reads this value and allows images from that host.
