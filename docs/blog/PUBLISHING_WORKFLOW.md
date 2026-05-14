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
9. Upload the main blog image in the Notion `Thumbnail` property.
10. Write the article inside the Notion page.
11. When ready, change `Status` to `Published`.

The website usually updates quickly through the Notion webhook. If that fails, it refreshes through ISR within about one hour.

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
- Thumbnail image is uploaded in the `Thumbnail` property.
- Article body is complete.

## Unpublishing A Post

To hide a post:

1. Open the post in Notion.
2. Change `Status` from `Published` to `Archived` or `Draft`.
3. Wait for the webhook or ISR refresh.

For permanent deletion, use the full deletion order in:

- [DELETE_BLOG_POSTS.md](/Users/temmie/codes-and-scripts/projects/general/fruitful-vines-schools-website/docs/blog/DELETE_BLOG_POSTS.md)

The short rule is: archive in Notion first, then confirm the public post is gone.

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

- The image was uploaded in the Notion `Thumbnail` property.
- If `Thumbnail` is empty, the Notion page cover is set.
- Body images were uploaded directly inside the Notion page body.

### Wrong Category

Open the post in Notion and choose the correct `Category`.

### Old Content Is Still Showing

Wait up to one hour. If the content still does not update, a developer can call the manual revalidation endpoint.

### Slug Changed After Publishing

Changing the slug changes the public URL. Update any links that used the old URL.
