#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Detect and fix TypeScript errors automatically

.DESCRIPTION
    This script scans for TypeScript errors and attempts to fix them automatically.
    It creates backups before making changes.

.PARAMETER DryRun
    Show what would be fixed without making changes

.PARAMETER NoBackup
    Skip creating backups (not recommended)

.PARAMETER Path
    Root directory to scan (default: current directory)

.EXAMPLE
    .\fix-typescript-errors.ps1
    Fix all TypeScript errors

.EXAMPLE
    .\fix-typescript-errors.ps1 -DryRun
    Preview fixes without applying them

.EXAMPLE
    .\fix-typescript-errors.ps1 -Path ./src
    Fix errors in specific directory
#>

param(
    [switch]$DryRun,
    [switch]$NoBackup,
    [string]$Path = "."
)

$ErrorActionPreference = "Stop"

Write-Host "🔧 TypeScript Error Auto-Fixer" -ForegroundColor Cyan
Write-Host "================================`n" -ForegroundColor Cyan

# Check if Python is available
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✓ Python found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Python not found. Please install Python 3.7+" -ForegroundColor Red
    exit 1
}

# Build command
$cmd = "python scripts/python/auto_fix_typescript_errors.py"

if ($DryRun) {
    $cmd += " --dry-run"
    Write-Host "ℹ️  Running in DRY RUN mode - no changes will be made`n" -ForegroundColor Yellow
}

if ($NoBackup) {
    $cmd += " --no-backup"
    Write-Host "⚠️  Backups disabled`n" -ForegroundColor Yellow
}

if ($Path -ne ".") {
    $cmd += " --path `"$Path`""
}

# Run the fixer
Write-Host "Running: $cmd`n" -ForegroundColor Gray

try {
    Invoke-Expression $cmd
    $exitCode = $LASTEXITCODE
    
    if ($exitCode -eq 0) {
        Write-Host "`n✅ All errors fixed successfully!" -ForegroundColor Green
        
        if (-not $DryRun) {
            Write-Host "`nNext steps:" -ForegroundColor Cyan
            Write-Host "  1. Review changes: git diff" -ForegroundColor White
            Write-Host "  2. Run tests: npm test" -ForegroundColor White
            Write-Host "  3. Commit: git commit -am 'fix: auto-fix TypeScript errors'" -ForegroundColor White
        }
    } else {
        Write-Host "`n⚠️  Some errors could not be fixed automatically" -ForegroundColor Yellow
        Write-Host "Check typescript-fix-report.json for details" -ForegroundColor Gray
    }
    
    exit $exitCode
    
} catch {
    Write-Host "`n✗ Error running fixer: $_" -ForegroundColor Red
    exit 1
}
