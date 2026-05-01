# Move .next cache to fast local temp directory
# Run as Administrator: .\setup-fast-cache.ps1

$projectRoot = $PSScriptRoot
$nextDir = Join-Path $projectRoot ".next"
$tempCache = Join-Path $env:LOCALAPPDATA "Temp\dabt-next-turbo"

Write-Host "Setting up fast cache..." -ForegroundColor Cyan

# Remove existing .next if it exists
if (Test-Path $nextDir) {
    Write-Host "Removing existing .next directory..." -ForegroundColor Yellow
    Remove-Item -Path $nextDir -Recurse -Force
}

# Create temp cache directory
if (-not (Test-Path $tempCache)) {
    Write-Host "Creating temp cache at: $tempCache" -ForegroundColor Green
    New-Item -ItemType Directory -Path $tempCache -Force | Out-Null
}

# Create symlink
Write-Host "Creating symlink: .next -> $tempCache" -ForegroundColor Green
New-Item -ItemType SymbolicLink -Path $nextDir -Target $tempCache -Force | Out-Null

Write-Host "`n✅ Done! .next now points to fast local temp." -ForegroundColor Green
Write-Host "Run: npm run dev:https" -ForegroundColor Cyan
