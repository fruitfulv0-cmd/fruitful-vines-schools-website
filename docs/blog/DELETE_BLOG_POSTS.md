# Delete Or Unpublish Blog Posts

Use this guide when a post should be hidden or permanently removed.

## Recommended Default: Archive, Do Not Delete

For normal school operations, prefer archiving in Notion:

1. Open `School Blog / News` in Notion.
2. Open the post.
3. Change `Status` from `Published` to `Archived`.
4. Wait for the webhook refresh or ISR refresh.
5. Confirm the post no longer appears on `/blog`.
6. Keep the R2 media files in place.

This keeps school records intact and avoids broken cached images.

## Temporary Hide

Use this when a post needs edits or review:

1. Change Notion `Status` to `Draft` or `Review`.
2. Wait for the webhook or up to 15 minutes for ISR.
3. Edit the post.
4. Change `Status` back to `Published` when ready.

Do not delete R2 files for temporary hides.

## Permanent Deletion Order

Only permanently delete a post when the school is sure it should not be kept for records.

1. Change Notion `Status` to `Archived`.
2. Confirm `/blog` no longer lists the post.
3. Confirm `/blog/[slug]` no longer resolves publicly.
4. Export or copy any content the school needs to keep.
5. Check whether any R2 images are reused by another post.
6. Delete the Notion page or leave it archived, depending on school policy.
7. Delete the matching R2 prefix last.

R2 deletion happens last because deleting images first can create broken images while pages or caches still reference those URLs.

## R2 Prefix To Delete

Use the post's slug and date folder. Example:

```text
blog/2026/01/welcome-to-new-term/
```

Only delete that prefix after confirming no other Notion post references its images.

## Shared Image Safety Check

Before deleting an R2 folder:

1. Open the Notion database.
2. Search for the image filename or slug.
3. Search this repo's migration folder for the same URL.
4. If another post uses the image, keep the file in R2.

## After Deletion

Run manual revalidation if needed:

```text
POST /api/blog/revalidate?secret=YOUR_BLOG_REVALIDATE_SECRET
```

If not run manually, ISR should refresh within about 15 minutes.
