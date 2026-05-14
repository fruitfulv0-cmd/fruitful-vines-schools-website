# Legacy Cloudflare R2 Blog Setup

This document is kept only for historical developer reference. Cloudflare R2 is no longer part of the normal Notion blog publishing workflow.

School staff should not upload blog thumbnails to R2 and should not paste public media URLs into Notion.

Current blog image workflow:

1. Upload the main image in the Notion `Thumbnail` Files & media property.
2. Write article body images directly inside the Notion page body.
3. Publish the post.

The website resolves blog images in this order:

```text
Notion Thumbnail -> Notion page cover -> default branded school image
```

R2 may still be used elsewhere in the project for site assets, backups, migrations, or backend storage. Do not remove global R2 configuration just because it is no longer used for blog thumbnails.
