# Notion Blog Setup

This guide is for the developer or technical admin setting up the Notion blog database.

Official references:

- Notion integrations overview: https://developers.notion.com/guides/get-started/overview
- Build your first Notion integration: https://developers.notion.com/docs/create-a-notion-integration
- Notion data source query reference: https://developers.notion.com/reference/query-a-data-source
- Notion webhooks: https://developers.notion.com/reference/webhooks

## Goal

Set up Notion so school staff can publish blog posts without touching code.

Flow:

```text
Notion post
  -> Notion API
  -> Next.js blog service
  -> /blog, /blog/[slug], homepage latest posts
```

## Step 1: Create The Blog Database

1. Open Notion.
2. Create or open the school website workspace.
3. Create a new full-page database.
4. Name it:

```text
School Blog / News
```

5. Each row in this database is one blog post.
6. The article body is written inside the row's page.

## Step 2: Add Exact Properties

Add these properties exactly. Property names are case-sensitive from the website's point of view.

| Property | Type | Required For Publishing |
| --- | --- | --- |
| `Title` | Title | Yes |
| `Slug` | Rich text | Yes |
| `Status` | Status or Select | Yes |
| `Published Date` | Date | Yes |
| `Category` | Select | Warning fallback if missing |
| `Excerpt` | Rich text | Warning fallback if missing |
| `Thumbnail` | Files & media | Warning fallback if missing |
| `Author` | Rich text | Warning fallback if missing |
| `Featured` | Checkbox | No |

Status values:

- `Draft`
- `Review`
- `Published`
- `Archived`

Category values:

- `News`
- `Events`
- `Admissions`
- `Academics`
- `Awards`
- `Community`

## Step 3: Create A New Post Template

Inside the database, create a Notion template named:

```text
Blog Post Template
```

Template body:

```markdown
## Publishing Checklist

- [ ] Title is clear.
- [ ] Slug is lowercase kebab-case.
- [ ] Excerpt is filled.
- [ ] Published Date is set.
- [ ] Category is selected.
- [ ] Thumbnail image is uploaded in the `Thumbnail` property.
- [ ] Article body is complete.
- [ ] Status is changed to Published only when ready.

## Article

Write the post here.
```

Set default template values if Notion allows it:

- `Status`: `Draft`
- `Author`: `Fruitful Vines Schools`
- `Category`: `News`

## Step 4: Create The Notion Integration

1. Go to Notion integration settings.
2. Create a new internal integration.
3. Name it:

```text
Fruitful Vines Website Blog
```

4. Give it read access/content read capability.
5. Copy the integration token.
6. Save it in Vercel as:

```text
NOTION_API_KEY=ntn_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

## Step 5: Share The Database With The Integration

This is required. The API cannot read the database until it is explicitly shared.

1. Open the original `School Blog / News` database in Notion.
2. Select `Share`.
3. Add/connect `Fruitful Vines Website Blog`.
4. Confirm the integration can access the database.

Do not share only a linked database view. Share the original database.

## Step 6: Save The Database/Data Source ID

Use the newest Notion API model supported by the installed SDK.

Preferred:

```text
NOTION_BLOG_DATA_SOURCE_ID=...
```

Fallback for older SDK/API setups:

```text
NOTION_BLOG_DATABASE_ID=...
```

The code checks `NOTION_BLOG_DATA_SOURCE_ID` first and falls back to `NOTION_BLOG_DATABASE_ID`.

## Step 7: Configure Notion Webhook

1. In the Notion integration settings, open `Webhooks`.
2. Create a webhook subscription.
3. Use the production endpoint:

```text
https://your-production-domain.com/api/notion/webhook
```

4. Subscribe to page/database content update events relevant to the blog database.
5. Notion sends a one-time `verification_token`.
6. Store that token in Vercel:

```text
NOTION_WEBHOOK_VERIFICATION_TOKEN=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

7. Verify the subscription in Notion.

The website validates future webhook events with the `X-Notion-Signature` header.

## Step 8: Test Publishing

Create a test row:

| Property | Example |
| --- | --- |
| Title | Admission Open for 2026 |
| Slug | `admission-open-2026` |
| Status | `Published` |
| Published Date | `2026-05-12` |
| Category | `Admissions` |
| Excerpt | Applications are now open for the 2026 academic session. |
| Thumbnail | Upload an image file |
| Author | Fruitful Vines Schools |

Then confirm:

- `/blog` shows the post.
- `/blog/admission-open-2026` opens the article.
- The homepage latest posts section updates.

If the post does not appear immediately, wait up to one hour or use the manual revalidation endpoint.
