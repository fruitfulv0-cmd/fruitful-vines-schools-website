# Blog Publishing Workflow

This guide is for school staff and maintainers.

## Normal Publishing Steps

1. Open the Notion database `School Blog / News`.
2. Click `New`.
3. Fill in `Title`.
4. Fill in `Slug` using lowercase kebab-case.
5. Set `Status` to `Draft`.
6. Add `Excerpt`.
7. Set `Published Date`.
8. Choose `Category`.
9. Upload the thumbnail to Cloudflare R2.
10. Paste the R2 public image URL into `Thumbnail URL`.
11. Write the article inside the Notion page.
12. When ready, change `Status` to `Published`.

The website usually updates quickly through the Notion webhook. If that fails, it refreshes through ISR within about 15 minutes.

## Status Meanings

- `Draft`: still being written; hidden from website.
- `Review`: waiting for approval; hidden from website.
- `Published`: visible on the website.
- `Archived`: no longer visible on the website.

## New Post Checklist

Before setting `Status = Published`, check:

- Title is clear.
- Slug is lowercase kebab-case.
- Excerpt is filled.
- Published Date is set.
- Category is selected.
- Thumbnail URL opens in the browser.
- Article body is complete.

## Unpublishing A Post

To hide a post:

1. Open the post in Notion.
2. Change `Status` from `Published` to `Archived` or `Draft`.
3. Wait for the webhook or ISR refresh.

For permanent deletion, use the full deletion order in:

- [DELETE_BLOG_POSTS.md](/Users/temmie/codes-and-scripts/projects/general/fruitful-vines-schools-website/docs/blog/DELETE_BLOG_POSTS.md)

The short rule is: archive in Notion first, confirm the public post is gone, then delete R2 media last only if the images are not shared by another post.

## Troubleshooting

### Post Does Not Appear

Check:

- `Status` is exactly `Published`.
- `Title` is filled.
- `Slug` is lowercase kebab-case.
- `Published Date` is set.
- The Notion integration has access to the original database.

### Image Is Broken

Check:

- The image was uploaded to R2.
- The image URL uses the public custom media domain.
- The URL opens in a normal browser window.
- The URL was pasted into `Thumbnail URL`.

### Wrong Category

Open the post in Notion and choose the correct `Category`.

### Old Content Is Still Showing

Wait up to 15 minutes. If the content still does not update, a developer can call the manual revalidation endpoint.

### Slug Changed After Publishing

Changing the slug changes the public URL. Update any links that used the old URL.
