# Vercel Blog Deployment Setup

Official references:

- Vercel project settings: https://vercel.com/docs/project-configuration/project-settings
- Vercel environment variables: https://vercel.com/docs/environment-variables

## Goal

Configure the production deployment so the website can read Notion, render R2-hosted images, and refresh blog content without redeploying for every post.

## Step 1: Open Project Environment Variables

1. Open Vercel.
2. Select the correct team.
3. Open the Fruitful Vines Schools website project.
4. Open `Settings`.
5. Open `Environment Variables`.

## Step 2: Add Production Variables

Add these to the `Production` environment.

```text
NOTION_API_KEY=ntn_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_BLOG_DATA_SOURCE_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_BLOG_DATABASE_ID=
NOTION_WEBHOOK_VERIFICATION_TOKEN=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
BLOG_REVALIDATE_SECRET=replace-with-random-secret
R2_PUBLIC_URL=https://media.fruitfulvineschools.org
R2_ACCOUNT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
R2_ACCESS_KEY_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
R2_SECRET_ACCESS_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
R2_BUCKET_NAME=fruitfulvines-blog-media
```

Use `NOTION_BLOG_DATA_SOURCE_ID` when available. Keep `NOTION_BLOG_DATABASE_ID` empty unless the active Notion SDK/API setup needs the older database query path.

## Step 3: Add Preview Variables

For safer testing, add the same variables to `Preview` after production values are known.

Recommended preview behavior:

- Use the same Notion database if the school accepts preview deployments reading real content.
- Or create a separate Notion test database and use its data source ID for Preview.

## Step 4: Redeploy After Env Changes

Vercel environment variable changes do not affect already-built deployments. After adding or changing env vars:

1. Trigger a new deployment by pushing a commit, or
2. Redeploy the latest production deployment from Vercel.

## Step 5: Configure Notion Webhook URL

After the production deployment is live, configure the Notion webhook endpoint:

```text
https://your-production-domain.com/api/notion/webhook
```

Store the Notion webhook verification token in:

```text
NOTION_WEBHOOK_VERIFICATION_TOKEN
```

Then redeploy again if the token was added after the current deployment.

## Step 6: Validate The Blog Connection

Call the protected validation endpoint:

```text
https://your-production-domain.com/api/notion/validate?secret=YOUR_BLOG_REVALIDATE_SECRET
```

Expected success shape:

```json
{
  "validPosts": 1,
  "excludedPublishedPosts": [],
  "warningPosts": []
}
```

If there are warnings, fix them in Notion or R2.

## Step 7: Manual Refresh

If a post was updated in Notion and the webhook did not refresh the website, call:

```text
POST https://your-production-domain.com/api/blog/revalidate?secret=YOUR_BLOG_REVALIDATE_SECRET
```

The site still has ISR fallback, so content should refresh naturally within about 15 minutes even if manual refresh is not used.
