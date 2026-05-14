# Delete Or Unpublish Blog Posts

Use this guide when a post should be hidden or permanently removed.

## Recommended Default: Archive, Do Not Delete

For normal school operations, prefer archiving in Notion:

1. Open `School Blog / News` in Notion.
2. Open the post.
3. Change `Status` from `Published` to `Archived`.
4. Wait for the webhook refresh or ISR refresh.
5. Confirm the post no longer appears on `/blog`.
This keeps school records intact and avoids broken cached images.

## Temporary Hide

Use this when a post needs edits or review:

1. Change Notion `Status` to `Draft` or `Review`.
2. Wait for the webhook or up to one hour for ISR.
3. Edit the post.
4. Change `Status` back to `Published` when ready.

Do not delete uploaded Notion images for temporary hides.

## Permanent Deletion Order

Only permanently delete a post when the school is sure it should not be kept for records.

1. Change Notion `Status` to `Archived`.
2. Confirm `/blog` no longer lists the post.
3. Confirm `/blog/[slug]` no longer resolves publicly.
4. Export or copy any content the school needs to keep.
5. Delete the Notion page or leave it archived, depending on school policy.

Images uploaded to the Notion `Thumbnail` property and page body are managed in Notion.

## After Deletion

Run manual revalidation if needed:

```text
POST /api/blog/revalidate?secret=YOUR_BLOG_REVALIDATE_SECRET
```

If not run manually, ISR should refresh within about one hour.
