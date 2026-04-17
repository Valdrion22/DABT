# Setup Local Build Directory for Fast Development
# This script creates a symbolic link from .next to a local directory
# Run this once per machine to speed up Next.js builds on network drives

$ErrorActionPreference = "Stop"

Write-Host "🚀 Setting up local build directory for faster Next.js development" -ForegroundColor Cyan
Write-Host ""

# Get project directory
$projectDir = Split-Path -Parent $PSScriptRoot
$projectName = Split-Path -Leaf $projectDir

# Define local build directory (on C: drive for speed)
$localBuildDir = "C:\Temp\dabt-next-dev"

Write-Host "📁 Project: $projectDir" -ForegroundColor Gray
Write-Host "📁 Local build cache: $localBuildDir" -ForegroundColor Gray
Write-Host ""

# Check if running as administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "⚠️  This script requires Administrator privileges to create symbolic links" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please run PowerShell as Administrator and try again:" -ForegroundColor Yellow
    Write-Host "  1. Right-click PowerShell" -ForegroundColor White
    Write-Host "  2. Select 'Run as Administrator'" -ForegroundColor White
    Write-Host "  3. Navigate to: $projectDir" -ForegroundColor White
    Write-Host "  4. Run: .\scripts\setup-local-build.ps1" -ForegroundColor White
    Write-Host ""
    exit 1
}

# Remove existing .next if it exists and is not a symlink
$nextDir = Join-Path $projectDir ".next"
if (Test-Path $nextDir) {
    $item = Get-Item $nextDir
    if ($item.LinkType -eq "SymbolicLink") {
        Write-Host "✓ Symbolic link already exists" -ForegroundColor Green
        Write-Host "  Target: $($item.Target)" -ForegroundColor Gray
        Write-Host ""
        Write-Host "To recreate, first run: Remove-Item '$nextDir' -Force" -ForegroundColor Yellow
        exit 0
    } else {
        Write-Host "🗑️  Removing existing .next directory..." -ForegroundColor Yellow
        Remove-Item $nextDir -Recurse -Force
    }
}

# Create local build directory if it doesn't exist
if (-not (Test-Path $localBuildDir)) {
    Write-Host "📁 Creating local build directory..." -ForegroundColor Cyan
    New-Item -ItemType Directory -Path $localBuildDir -Force | Out-Null
}

# Create symbolic link
Write-Host "🔗 Creating symbolic link..." -ForegroundColor Cyan
try {
    New-Item -ItemType SymbolicLink -Path $nextDir -Target $localBuildDir -Force | Out-Null
    Write-Host ""
    Write-Host "✅ Success! Local build directory configured" -ForegroundColor Green
    Write-Host ""
    Write-Host "Benefits:" -ForegroundColor Cyan
    Write-Host "  ✓ 5-10x faster builds" -ForegroundColor White
    Write-Host "  ✓ Instant hot reload" -ForegroundColor White
    Write-Host "  ✓ No network latency" -ForegroundColor White
    Write-Host ""
    Write-Host "You can now run: npm run dev" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host ""
    Write-Host "❌ Failed to create symbolic link" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    exit 1
}
