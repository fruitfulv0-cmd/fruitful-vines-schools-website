# Production Notion + R2 Blog Checklist

## Phase 1: Foundations

- [x] Confirm production blog scope is blog-only: `/blog`, `/blog/[slug]`, and homepage latest posts.
- [x] Keep ISR as the guaranteed baseline update mechanism.
- [x] Treat webhook/manual revalidation as fast-refresh enhancements.
- [x] Remove production dependence on mock blog data.
- [x] Keep editor workflow simple: Notion for writing, R2 for images, Next.js for display.

## Phase 2: Notion Setup

- [x] Document exact Notion dashboard setup steps.
- [ ] Create Notion database: `School Blog / News`.
- [ ] Add required properties exactly: `Title`, `Slug`, `Status`, `Published Date`, `Category`, `Excerpt`, `Thumbnail URL`, `Author`, `Featured`.
- [ ] Configure `Status` values: `Draft`, `Review`, `Published`, `Archived`.
- [ ] Configure `Category` values: `News`, `Events`, `Admissions`, `Academics`, `Awards`, `Community`.
- [ ] Create a Notion integration.
- [ ] Share the original Notion database with the integration.
- [ ] Record the data source ID or database ID for environment configuration.
- [ ] Add a Notion template with the publishing checklist.

## Phase 3: Cloudflare R2 Setup

- [x] Document exact Cloudflare R2 dashboard setup steps.
- [x] Document exact R2 access key setup steps.
- [ ] Create a Cloudflare R2 bucket for blog media.
- [ ] Configure a custom public media domain, for example `media.fruitfulvinesschools.com`.
- [ ] Use folder convention `blog/YYYY/MM/post-slug/thumbnail.webp`.
- [ ] Use thumbnail size `1200x675`, article images max width `1600px`, preferred format `.webp`.
- [x] Document that Notion-hosted temporary image URLs should not be used for production thumbnails.
- [x] Add R2 media domain support to Next.js image remote patterns.

## Phase 4: Environment Variables

- [x] Add Notion variables to `.env.example`.
- [x] Add revalidation variables to `.env.example`.
- [x] Add R2 variables to `.env.example`.
- [x] Document exact Vercel environment variable setup steps.
- [ ] Add the same variables to Vercel.

## Phase 5: Real Notion Blog Repository

- [x] Add a real Notion client.
- [x] Add a Notion repository behind the existing blog service.
- [x] Use the latest stable Notion API supported by the installed SDK.
- [x] Prefer Data Source query if supported.
- [x] Keep database-query fallback isolated inside the repository.
- [x] Fetch only `Status = Published`.
- [x] Sort by `Published Date` descending.
- [x] Fetch page blocks for full article pages.
- [x] Return clean `BlogPostCard` and `BlogPost` objects.
- [x] Ensure public pages never depend on raw Notion response shapes.

## Phase 6: Validation And Fallbacks

- [x] Exclude published posts when fatal fields are missing.
- [x] Allow warning-only missing fields.
- [x] Add defaults for missing excerpt, thumbnail, author, and category.
- [x] Add protected validation endpoint: `GET /api/notion/validate?secret=...`.
- [x] Return valid post count, excluded post issues, and warning-only post issues.
- [x] Do not build an admin dashboard in v1.

## Phase 7: Blog Rendering

- [x] Keep `/blog` wired to the blog service.
- [x] Keep `/blog/[slug]` wired to the blog service.
- [x] Keep homepage latest posts wired to the same blog service.
- [x] Keep `revalidate = 900`.
- [x] Render practical Notion blocks.
- [x] Safely skip unsupported complex blocks.

## Phase 8: Revalidation Without Redeploy

- [x] Add `POST /api/notion/webhook`.
- [x] Verify webhook requests with `X-Notion-Signature`.
- [x] Revalidate broadly in v1: `/`, `/blog`, and shared blog cache tag.
- [x] Add `POST /api/blog/revalidate`.
- [x] Protect manual revalidation with `BLOG_REVALIDATE_SECRET`.
- [x] Keep ISR as fallback if webhook/manual revalidation fails.

## Phase 9: Documentation

- [x] Create `docs/blog/NOTION_SCHEMA.md`.
- [x] Create `docs/blog/NOTION_SETUP.md`.
- [x] Create `docs/blog/PUBLISHING_WORKFLOW.md`.
- [x] Create `docs/blog/IMAGE_WORKFLOW_R2.md`.
- [x] Create `docs/blog/CLOUDFLARE_R2_SETUP.md`.
- [x] Create `docs/blog/DELETE_BLOG_POSTS.md`.
- [x] Create `docs/blog/VERCEL_DEPLOYMENT.md`.
- [x] Update `README.md` deployment section.
- [x] Separate maintainer/admin instructions from developer deployment instructions.
- [x] Include troubleshooting.

## Phase 9.1: Migration Upload Tooling

- [x] Add R2 media upload script for `migration/notion-r2-blog/r2-media`.
- [x] Add dry-run mode as the default.
- [x] Add `--confirm` mode for real uploads.
- [x] Add key derivation and public URL tests.
- [x] Document how to upload staged migration media to R2.
- [x] Document the correct Notion/R2 deletion order.

## Phase 10: Testing

- [ ] Published posts appear on `/blog`.
- [ ] Draft, Review, and Archived posts do not appear.
- [x] Missing thumbnail uses default branded image.
- [x] Missing excerpt does not crash the page.
- [x] Missing title, slug, invalid slug, or date excludes the post.
- [ ] Unknown slug returns 404.
- [x] Real Notion responses map into clean blog objects.
- [x] Webhook rejects invalid requests.
- [x] Manual revalidate rejects wrong or missing secret.
- [x] R2 images render through Next image config.
- [x] Production build succeeds.

## Phase 11: Rollout

- [x] Create a separate migration workspace for current posts, Notion rows, and R2 folder structure.
- [ ] Configure R2 and custom media domain.
- [ ] Configure Notion database and integration.
- [ ] Add Vercel environment variables.
- [ ] Deploy updated code.
- [ ] Publish one test post with an R2 thumbnail.
- [ ] Confirm `/blog` updates without redeploy.
- [ ] Confirm `/blog/[slug]` renders the article.
- [ ] Confirm homepage latest posts update.
- [ ] Train maintainers using the new documentation.
