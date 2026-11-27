#!/usr/bin/env bash
# =============================================================================
# AUTOMATED DATABASE BACKUP SCRIPT FOR POSTGRESQL (LINUX / CRON)
# =============================================================================

set -e

BACKUP_DIR="${BACKUP_DIR:-/var/backups/sensei_nihongo}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
FILENAME="tiengnhat_backup_${TIMESTAMP}.sql.gz"
CONTAINER_NAME="tiengnhat_postgres"
DB_NAME="tiengnhat_db"
DB_USER="postgres"

mkdir -p "$BACKUP_DIR"

echo "⏳ Starting PostgreSQL database backup at $(date)..."

# Dump and compress database from docker container
docker exec "$CONTAINER_NAME" pg_dump -U "$DB_USER" -d "$DB_NAME" | gzip > "${BACKUP_DIR}/${FILENAME}"

echo "✅ Backup successfully created at: ${BACKUP_DIR}/${FILENAME}"
echo "📊 Backup file size: $(du -h "${BACKUP_DIR}/${FILENAME}" | cut -f1)"

# Keep last 14 days of backups, delete older ones
echo "🧹 Cleaning up backups older than 14 days..."
find "$BACKUP_DIR" -type f -name "tiengnhat_backup_*.sql.gz" -mtime +14 -exec rm -f {} \;

echo "🎉 Backup and retention policy completed successfully!"
