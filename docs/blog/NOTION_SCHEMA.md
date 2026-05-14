# Notion Blog Schema

This site uses Notion as a lightweight CMS for the public blog only. Do not rename properties without updating the code.

## Database

Create one Notion database:

`School Blog / News`

Each row is one public blog/news post. The article body is written inside the Notion page for that row.

## Required Properties

| Property | Type | Rule |
| --- | --- | --- |
| `Title` | Title | Required. Public post title. |
| `Slug` | Rich text | Required. Lowercase kebab-case, for example `admission-open-2026`. |
| `Status` | Status or Select | Required. Use only `Draft`, `Review`, `Published`, `Archived`. |
| `Published Date` | Date | Required before publishing. |
| `Category` | Select | Use `News`, `Events`, `Admissions`, `Academics`, `Awards`, `Community`. |
| `Excerpt` | Rich text | Short card summary. Recommended. |
| `Thumbnail` | Files & media | Recommended. Upload the main blog image here. |
| `Author` | Rich text | Optional. Defaults to `Fruitful Vines Schools`. |
| `Featured` | Checkbox | Optional future homepage/highlight control. |

## Publishing Rules

Only posts with `Status = Published` appear on the website.

The website excludes a published post when:

- `Title` is missing.
- `Slug` is missing.
- `Slug` is not lowercase kebab-case.
- `Published Date` is missing.

The website still publishes the post, but reports a warning, when:

- `Excerpt` is missing.
- `Thumbnail` is missing and the page has no cover.
- `Author` is missing.
- `Category` is missing.

Fallbacks:

- Missing excerpt: the first paragraph is used when available, otherwise a generic summary.
- Missing thumbnail: Notion page cover, then the default branded school image.
- Missing author: `Fruitful Vines Schools`.
- Missing category: `News`.

## Slug Rules

Good slugs:

- `admission-open-2026`
- `inter-house-sports-day`
- `welcome-back-to-school`

Bad slugs:

- `Admission Open 2026`
- `admission_open_2026`
- `admission/open/2026`
- `admission-open-2026!`

After publishing, avoid changing the slug because the public article URL changes.

## Notion Integration Setup

1. Create an internal Notion integration for the school website.
2. Give it read access.
3. Share the original `School Blog / News` database with the integration.
4. Save the integration token as `NOTION_API_KEY`.
5. Save the data source ID as `NOTION_BLOG_DATA_SOURCE_ID` when using the newer Notion API model.
6. If the SDK/API setup uses the older database query path, save the database ID as `NOTION_BLOG_DATABASE_ID`.

Share the original database, not only a linked database view.
