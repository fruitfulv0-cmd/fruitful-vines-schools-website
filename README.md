# Fruitful Vines Schools – Next.js Monolith

A full-stack school website + secure portal built with **Next.js 16+ App Router**, TypeScript, PostgreSQL, Notion CMS, Cloudflare R2, and Docker.

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16+ (App Router, TypeScript) |
| Auth | NextAuth / Auth.js v5 (Credentials) |
| Database | PostgreSQL 16 (self-hosted, Docker) |
| Blog CMS | Notion API (headless) |
| File storage | Cloudflare R2 (S3-compatible) |
| Hosting | DigitalOcean VPS (Docker Compose) |
| Reverse proxy | Nginx + Let's Encrypt |
| CI/CD | GitLab Free + self-hosted runner |
| Package manager | Bun |

## Local Development

```bash
# 1. Clone & install
bun install

# 2. Configure env
cp .env.example .env
# Fill in: DATABASE_URL, NOTION_API_KEY, NOTION_BLOG_DATABASE_ID, AUTH_SECRET, R2_* keys

# 3. Start Postgres (Docker)
docker compose -f docker/docker-compose.yml up db -d

# 4. Run migrations
bun run db:migrate

# 5. Start dev server
bun dev
```

## App Structure

```
src/app/
  (public)/           # Marketing site + blog (no auth)
  (portal)/portal/    # Student/parent/teacher portal
  (admin)/admin/      # Admin CRUD (admin role only)
  api/                # Route handlers
```

## Roles

| Role | Access |
|------|--------|
| `admin` | Full `/admin/*` + all APIs |
| `teacher` | Portal: attendance entry, results entry |
| `student` | Portal: view own attendance, results, fees |
| `parent` | Portal: view child attendance, results, fees |

## Blog (Notion CMS)

Set up a Notion database with these properties:
- `Title` (title)
- `Slug` (rich_text)
- `Excerpt` (rich_text)
- `Cover image` (url) *or* use Notion page cover
- `Tags` (multi_select)
- `Author` (rich_text)
- `Published date` (date)
- `Status` (status: Draft | Published)

Blog index revalidates every **15 minutes**. Force sync via:
```bash
curl -X POST https://yoursite.com/api/notion/sync \
  -H "x-cron-secret: $CRON_SECRET"
```

## Production Deployment

```bash
# On VPS:
git clone https://gitlab.com/your-org/fruitful-vines /srv/fruitful-vines
cd /srv/fruitful-vines
cp .env.example .env  # fill in production values
chmod +x scripts/backup.sh

# First run (initialise DB + TLS):
docker compose -f docker/docker-compose.yml up -d

# Add nightly backup cron:
echo "0 2 * * * /srv/fruitful-vines/scripts/backup.sh" | crontab -
```

## GitLab CI/CD

1. Add self-hosted runner to the VPS
2. Set CI variables: `CI_REGISTRY_IMAGE`, secrets
3. Push to `main` → pipeline builds, migrates, and deploys automatically

## File Uploads (R2)

- Frontend requests a signed PUT URL: `POST /api/uploads/r2`
- Client uploads directly to R2 using the signed URL
- Download requires a signed GET URL generated server-side
- No file data transits through the Next.js server
