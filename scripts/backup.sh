#!/usr/bin/env bash
# Nightly PostgreSQL backup → Cloudflare R2
# Run via cron: 0 2 * * * /srv/fruitful-vines/scripts/backup.sh

set -euo pipefail

DATE=$(date +"%Y-%m-%d")
BACKUP_FILE="/tmp/fruitfulvines_${DATE}.sql.gz"
R2_KEY="backups/fruitfulvines_${DATE}.sql.gz"

echo "[backup] Starting DB dump for $DATE..."

# Dump and compress
PGPASSWORD="$POSTGRES_PASSWORD" pg_dump \
  -h db -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > "$BACKUP_FILE"

echo "[backup] Uploading to R2 key: $R2_KEY"

# Upload via AWS CLI (configured for R2)
aws s3 cp "$BACKUP_FILE" "s3://${R2_BUCKET_NAME}/${R2_KEY}" \
  --endpoint-url "https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com" \
  --no-progress

# Clean up
rm "$BACKUP_FILE"

# Prune backups older than 30 days
echo "[backup] Pruning old backups..."
CUTOFF=$(date -d "30 days ago" +"%Y-%m-%d")
aws s3 ls "s3://${R2_BUCKET_NAME}/backups/" \
  --endpoint-url "https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com" | \
  awk '{print $4}' | while read -r key; do
    FILE_DATE=$(echo "$key" | grep -oP '\d{4}-\d{2}-\d{2}')
    if [[ "$FILE_DATE" < "$CUTOFF" ]]; then
      aws s3 rm "s3://${R2_BUCKET_NAME}/backups/$key" \
        --endpoint-url "https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com"
      echo "[backup] Deleted old backup: $key"
    fi
  done

echo "[backup] Done ✓"
