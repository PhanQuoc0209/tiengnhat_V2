# =============================================================================
# AUTOMATED DATABASE BACKUP SCRIPT FOR POSTGRESQL (POWERSHELL / WINDOWS)
# =============================================================================

param (
    [string]$BackupDir = "$PSScriptRoot\..\backups",
    [string]$ContainerName = "tiengnhat_postgres",
    [string]$DbName = "tiengnhat_db",
    [string]$DbUser = "postgres"
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$BackupFile = Join-Path $BackupDir "tiengnhat_backup_$Timestamp.sql"

Write-Host "⏳ Bắt đầu sao lưu cơ sở dữ liệu PostgreSQL..." -ForegroundColor Yellow

try {
    # Thực thi lệnh pg_dump qua Docker
    docker exec $ContainerName pg_dump -U $DbUser -d $DbName > $BackupFile

    if (Test-Path $BackupFile) {
        $FileSize = (Get-Item $BackupFile).Length / 1MB
        Write-Host "✅ Sao lưu thành công!" -ForegroundColor Green
        Write-Host "📁 Tệp sao lưu: $BackupFile ($("{0:N2}" -f $FileSize) MB)" -ForegroundColor Cyan
    }

    # Xóa các bản sao lưu cũ hơn 14 ngày
    $OldFiles = Get-ChildItem -Path $BackupDir -Filter "tiengnhat_backup_*.sql" | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-14) }
    if ($OldFiles) {
        $OldFiles | Remove-Item -Force
        Write-Host "🧹 Đã dọn dẹp $($OldFiles.Count) bản sao lưu cũ hơn 14 ngày." -ForegroundColor Gray
    }
}
catch {
    Write-Host "❌ Lỗi trong quá trình sao lưu: $_" -ForegroundColor Red
    exit 1
}
