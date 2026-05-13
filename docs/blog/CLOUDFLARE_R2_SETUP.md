# Cloudflare R2 Bucket Setup

This guide is for the developer or technical admin setting up production blog images.

Official references:

- Cloudflare R2 bucket creation: https://developers.cloudflare.com/r2/buckets/create-buckets/
- Cloudflare R2 public buckets/custom domains: https://developers.cloudflare.com/r2/buckets/public-buckets/
- Cloudflare R2 caching with custom domains: https://developers.cloudflare.com/cache/interaction-cloudflare-products/r2/

## Goal

Create a permanent public media base URL like:

```text
https://media.fruitfulvineschools.org
```

Blog images will then use URLs like:

```text
https://media.fruitfulvineschools.org/blog/2026/05/admission-open-2026/thumbnail.webp
```

## Your Current State

From your screenshots, the setup is already here:

- Your R2 bucket exists: `fruitfulvines-blog-media`
- Your root domain is already managed in the same Cloudflare account: `fruitfulvineschools.org`
- Public access is still disabled on the bucket, which is normal before connecting the custom domain

That means you can skip domain onboarding and go straight to connecting an R2 custom subdomain.

## Step 1: Create The Bucket

1. Log in to Cloudflare.
2. Open `R2 Object Storage`.
3. Select `Create bucket`.
4. Use a lowercase bucket name, for example:

```text
fruitfulvines-blog-media
```

Cloudflare bucket naming rules:

- lowercase letters, numbers, and hyphens only.
- 3 to 63 characters.
- cannot start or end with a hyphen.

5. Create the bucket.

R2 buckets are private by default. This is expected.

## Step 2: Connect A Custom Public Domain

Use a custom domain for production. Do not depend on the `r2.dev` public development URL for the live school website.

Use this exact hostname:

```text
media.fruitfulvineschools.org
```

Step by step:

1. In Cloudflare, open `Storage & databases` -> `R2 Object Storage`.
2. Open the bucket:

```text
fruitfulvines-blog-media
```

3. Open the `Settings` tab for the bucket.
4. Find `Public access` -> `Custom Domains`.
5. Select `Add` or `Connect Domain`.
6. Enter:

```text
media.fruitfulvineschools.org
```

7. Select `Continue`.
8. Review the DNS record Cloudflare wants to add.
9. Confirm that the record is for the same Cloudflare-managed zone:

```text
fruitfulvineschools.org
```

10. Select `Connect Domain`.
11. Wait until the custom domain status changes from `Initializing` or `Pending` to `Active`.
12. If it stays stuck, refresh the page and use the retry option from the domain actions menu if Cloudflare shows one.

This should work cleanly because your main school domain is already active in the same Cloudflare account.

## Step 3: Confirm The DNS Record

After connecting the domain:

1. Open the custom domain row inside the bucket settings.
2. Open the action menu if needed.
3. Select `Manage DNS` if Cloudflare shows it.
4. Confirm Cloudflare created the expected DNS record for:

```text
media.fruitfulvineschools.org
```

Do not create a manual CNAME to an `r2.dev` URL.

## Step 4: Keep r2.dev Disabled In Production

Cloudflare allows a managed `r2.dev` public URL for development. For production:

- Prefer the custom domain.
- Disable `r2.dev` access after testing.
- Do not create a CNAME to an `r2.dev` URL.

Custom domains support better production controls such as caching, WAF rules, and bot protections.

Step by step:

1. Stay on the same bucket.
2. Open `Settings`.
3. Find `Public Development URL`.
4. If it is enabled, select `Disable`.
5. Type the confirmation text Cloudflare asks for, usually:

```text
disallow
```

6. Confirm the action.

For your production setup, only this URL should be used publicly:

```text
https://media.fruitfulvineschools.org
```

## Step 5: Configure Caching

Through the custom domain, Cloudflare can cache R2 files at the edge.

Recommended production behavior:

- Use the custom media domain for all blog images.
- Keep image filenames stable only when the image should stay the same.
- If replacing an image, prefer uploading a new filename to avoid stale browser/CDN cache.
- If you later add Cache Rules in the domain zone, use them on the `media` subdomain, not on ad hoc file URLs.

Example:

```text
thumbnail-v2.webp
```

instead of overwriting:

```text
thumbnail.webp
```

## Step 6: Upload Folder Structure

This must match the migration workspace already created in the repo:

- [migration/notion-r2-blog/README.md](/Users/temmie/codes-and-scripts/projects/general/fruitful-vines-schools-website/migration/notion-r2-blog/README.md)
- [migration/notion-r2-blog/r2-media/README.md](/Users/temmie/codes-and-scripts/projects/general/fruitful-vines-schools-website/migration/notion-r2-blog/r2-media/README.md)
- [migration/notion-r2-blog/notion-database/posts.csv](/Users/temmie/codes-and-scripts/projects/general/fruitful-vines-schools-website/migration/notion-r2-blog/notion-database/posts.csv)

Use this object key convention:

```text
blog/YYYY/MM/post-slug/thumbnail.webp
blog/YYYY/MM/post-slug/image-01.webp
blog/YYYY/MM/post-slug/image-02.webp
blog/YYYY/MM/post-slug/image-03.webp
```

Example:

```text
blog/2026/05/admission-open-2026/thumbnail.webp
```

### How To Upload With The Migration Folder

Use the local migration folder as your source of truth.

For example, if you prepare a local file at:

```text
migration/notion-r2-blog/r2-media/blog/2026/01/welcome-to-new-term/thumbnail.webp
```

upload it to the R2 bucket with this exact object key:

```text
blog/2026/01/welcome-to-new-term/thumbnail.webp
```

Then the final public URL should be:

```text
https://media.fruitfulvineschools.org/blog/2026/01/welcome-to-new-term/thumbnail.webp
```

### Upload Steps In The Cloudflare Dashboard

1. Open the bucket `fruitfulvines-blog-media`.
2. Stay on the `Objects` tab.
3. Select `Add folder` and create the path level by level if needed:
   `blog`
   `2026`
   `01`
   `welcome-to-new-term`
4. Open the final post folder.
5. Upload:
   - `thumbnail.webp`
   - `image-01.webp`
   - `image-02.webp`
   - `image-03.webp`
6. Repeat for each post listed in the migration workspace.

## Step 7: Link R2 Uploads Back To The Migration Plan

After each upload:

1. Copy the final public URL that matches the object key.
2. Open:

```text
migration/notion-r2-blog/notion-database/posts.csv
```

3. Confirm the `Thumbnail URL` value matches the URL you uploaded.
4. Open the matching post Markdown file in:

```text
migration/notion-r2-blog/posts/
```

5. If the article uses body images, update those image references to the exact R2 public URLs before pasting into Notion.

This keeps the migration folder, R2 objects, and Notion entries aligned.

## Step 8: Add Website Environment Variables

In Vercel, add:

```text
R2_PUBLIC_URL=https://media.fruitfulvineschools.org
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=fruitfulvines-blog-media
```

For v1, the website only needs `R2_PUBLIC_URL` to render public images. The other R2 variables are documented for future upload tooling and operational consistency.

## Step 9: Create R2 Access Keys For Migration Uploads

Create access keys only for the trusted person or machine running the migration uploader.

1. In Cloudflare, open `Storage & databases` -> `R2 Object Storage`.
2. Open `Overview`.
3. Find the API access or access keys area.
4. Select `Manage API tokens` or `Manage R2 API tokens`.
5. Create an API token for R2.
6. Choose `Object Read & Write`.
7. Scope the token to this bucket only:

```text
fruitfulvines-blog-media
```

8. Create the token.
9. Copy the `Access Key ID` and `Secret Access Key` immediately.

Cloudflare shows the secret only once. If you lose it, create a new token and delete the old one.

Use these values locally when running the migration uploader:

```bash
export R2_ACCOUNT_ID=your-cloudflare-account-id
export R2_ACCESS_KEY_ID=your-r2-access-key-id
export R2_SECRET_ACCESS_KEY=your-r2-secret-access-key
export R2_BUCKET_NAME=fruitfulvines-blog-media
export R2_PUBLIC_URL=https://media.fruitfulvineschools.org
```

The S3-compatible endpoint is:

```text
https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com
```

If needed, set it explicitly:

```bash
export R2_ENDPOINT=https://your-cloudflare-account-id.r2.cloudflarestorage.com
```

Then run the uploader documented in:

- [UPLOAD_TO_R2.md](/Users/temmie/codes-and-scripts/projects/general/fruitful-vines-schools-website/migration/notion-r2-blog/UPLOAD_TO_R2.md)

## Step 10: Test The Public URL

1. Upload one test image:

```text
blog/test/thumbnail.webp
```

2. Open this URL in a browser:

```text
https://media.fruitfulvineschools.org/blog/test/thumbnail.webp
```

3. Confirm the image loads without login.
4. Paste that URL into a test Notion post's `Thumbnail URL`.
5. Confirm the site can render it after `R2_PUBLIC_URL` is updated in Vercel.

## Step 11: Use The Migration Folder To Populate Notion

Once the custom domain is active and you can open public image URLs:

1. Open:

```text
migration/notion-r2-blog/notion-database/posts.csv
```

2. Create the matching rows in the `School Blog / News` Notion database.
3. For each row, copy the article content from:

```text
migration/notion-r2-blog/posts/
```

4. Paste the body into the matching Notion page.
5. Confirm the `Thumbnail URL` matches the uploaded R2 object.
6. Keep `Status` as `Draft` or `Review` until you are satisfied.
7. Set `Status = Published` when ready.

## Maintainer Rules

- Upload blog images to R2 first.
- Copy the custom-domain URL.
- Paste it into Notion.
- Do not use the Cloudflare dashboard-only/private URL.
- Do not use temporary Notion-uploaded image URLs for production thumbnails.
- Keep the R2 object path and the migration folder path identical.
- Use the `fruitfulvineschools.org` media subdomain consistently:

```text
https://media.fruitfulvineschools.org
```
