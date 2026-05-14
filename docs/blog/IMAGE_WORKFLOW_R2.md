# Notion Blog Image Workflow

School staff should manage blog images directly in Notion. Do not paste public media URLs into the blog database.

## Thumbnail Images

Use the Notion database property:

```text
Thumbnail
```

Type:

```text
Files & media
```

The website uses this image in three places:

- Homepage blog cards.
- `/blog` listing cards.
- `/blog/[slug]` article hero.

If `Thumbnail` is empty, the website uses the Notion page cover. If the page cover is also empty, the website uses the default branded school image.

## Article Images

Upload body images directly inside the Notion page body. Body images are article content only. They are not promoted into thumbnails or hero images.

## Recommended Sizes

- Thumbnail image: landscape, about `1200x675`.
- Article images: up to about `1600px` wide.
- Preferred format: `.jpg`, `.png`, or `.webp`.

## Important Rules

- Do not paste media URLs for blog thumbnails.
- Do not use a URL property for thumbnails.
- Use the Notion `Thumbnail` Files & media property.
- Keep body images inside the article body.
