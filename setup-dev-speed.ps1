#!/usr/bin/env pwsh
# Auto-configure Next.js build directory for optimal speed
# Detects if project is on network drive and redirects .next to local drive

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "Next.js Dev Speed Optimizer" -ForegroundColor Cyan
Write-Host ""

# Get project root
$projectRoot = $PSScriptRoot
$nextDir = Join-Path $projectRoot ".next"

# Detect if on network drive OR slow drive
$drive = Split-Path -Qualifier $projectRoot
$driveInfo = Get-PSDrive -Name $drive.TrimEnd(':') -ErrorAction SilentlyContinue

$needsOptimization = $false
$reason = ""

# Check if network drive
if ($driveInfo.DisplayRoot -match '\\') {
    $needsOptimization = $true
    $reason = "Network drive detected: $($driveInfo.DisplayRoot)"
    Write-Host $reason -ForegroundColor Yellow
}
# Check if E: drive (typically slower in school setups)
elseif ($drive -eq "E:") {
    $needsOptimization = $true
    $reason = "E: drive detected (may be slower storage)"
    Write-Host $reason -ForegroundColor Yellow
}
else {
    Write-Host "Drive: $drive" -ForegroundColor Green
}

if ($needsOptimization) {
    # Create local build directory
    $localBuildDir = Join-Path $env:LOCALAPPDATA "dabt-next-build"
    
    Write-Host "Creating local build directory: $localBuildDir" -ForegroundColor Cyan
    New-Item -ItemType Directory -Path $localBuildDir -Force | Out-Null
    
    # Remove existing .next if it exists
    if (Test-Path $nextDir) {
        Write-Host "Removing existing .next..." -ForegroundColor Yellow
        Remove-Item -Recurse -Force $nextDir
    }
    
    # Create symlink
    Write-Host "Creating symlink: .next -> local drive" -ForegroundColor Cyan
    New-Item -ItemType SymbolicLink -Path $nextDir -Target $localBuildDir -Force | Out-Null
    
    Write-Host ""
    Write-Host "Speed optimization complete!" -ForegroundColor Green
    Write-Host "Build output redirected to local drive" -ForegroundColor Gray
    Write-Host "Network latency eliminated" -ForegroundColor Gray
    Write-Host ""
    
} else {
    Write-Host ""
    Write-Host "Already on local drive - no optimization needed" -ForegroundColor Green
    Write-Host ""
}

Write-Host "Run npm run dev to start development server" -ForegroundColor Cyan
Write-Host ""
