#!/usr/bin/env pwsh
<#
.SYNOPSIS
    DABT v2 - Safe Cleanup Script
    Removes obsolete documentation, test files, and build artifacts

.DESCRIPTION
    This script safely removes useless files and folders from the DABT v2 project.
    It creates a backup before deletion and provides a dry-run option.

.PARAMETER DryRun
    If specified, shows what would be deleted without actually deleting

.PARAMETER NoBackup
    Skip creating backup (not recommended)

.EXAMPLE
    .\cleanup-useless-files.ps1 -DryRun
    Shows what would be deleted

.EXAMPLE
    .\cleanup-useless-files.ps1
    Performs actual cleanup with backup
#>

param(
    [switch]$DryRun,
    [switch]$NoBackup
)

$ErrorActionPreference = "Stop"

# Colors for output
function Write-Success { Write-Host $args -ForegroundColor Green }
function Write-Warning { Write-Host $args -ForegroundColor Yellow }
function Write-Error { Write-Host $args -ForegroundColor Red }
function Write-Info { Write-Host $args -ForegroundColor Cyan }

Write-Info "🧹 DABT v2 - Cleanup Script"
Write-Info "=========================="
Write-Info ""

if ($DryRun) {
    Write-Warning "🔍 DRY RUN MODE - No files will be deleted"
    Write-Info ""
}

# Create backup directory
$backupDir = "backup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
if (-not $NoBackup -and -not $DryRun) {
    Write-Info "📦 Creating backup directory: $backupDir"
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
}

# Track statistics
$stats = @{
    FilesDeleted = 0
    FoldersDeleted = 0
    SpaceSaved = 0
}

function Remove-SafeItem {
    param(
        [string]$Path,
        [string]$Description
    )
    
    if (Test-Path $Path) {
        $item = Get-Item $Path
        $size = 0
        
        if ($item.PSIsContainer) {
            $size = (Get-ChildItem $Path -Recurse -File | Measure-Object -Property Length -Sum).Sum
        } else {
            $size = $item.Length
        }
        
        $sizeKB = [math]::Round($size / 1KB, 2)
        
        if ($DryRun) {
            Write-Warning "  [DRY RUN] Would delete: $Path ($sizeKB KB)"
        } else {
            # Backup if requested
            if (-not $NoBackup) {
                $backupPath = Join-Path $backupDir $Path
                $backupParent = Split-Path $backupPath -Parent
                if (-not (Test-Path $backupParent)) {
                    New-Item -ItemType Directory -Path $backupParent -Force | Out-Null
                }
                Copy-Item $Path $backupPath -Recurse -Force
            }
            
            # Delete
            Remove-Item $Path -Recurse -Force
            Write-Success "  ✓ Deleted: $Path ($sizeKB KB)"
            
            if ($item.PSIsContainer) {
                $stats.FoldersDeleted++
            } else {
                $stats.FilesDeleted++
            }
            $stats.SpaceSaved += $size
        }
    } else {
        Write-Info "  ⊘ Not found: $Path"
    }
}

# ============================================
# PHASE 1: Delete Obsolete Documentation
# ============================================
Write-Info ""
Write-Info "📚 Phase 1: Cleaning obsolete documentation..."
Write-Info ""

$obsoleteDocs = @(
    "CLEANUP_COMPLETE_SUMMARY.md",
    "FINAL_INTEGRATION_SUMMARY.md",
    "PHASE_1.1_COMPLETION_SUMMARY.md",
    "REFACTORING_COMPLETE_SUMMARY.md",
    "UNIFIED_DASHBOARD_IMPLEMENTATION.md",
    "IMPLEMENTATION_CHECKLIST.md",
    "MIGRATION_CHECKLIST.md",
    "REFACTORING_PLAN.md",
    "RESTRUCTURING_INDEX.md",
    "RESTRUCTURING_PLAN.md",
    "RESTRUCTURING_README.md",
    "RESTRUCTURING_SUMMARY.md",
    "SUPABASE_CLIENT_AUDIT.md",
    "SUPABASE_INTEGRATION_PLAN.md",
    "SUPABASE_REFACTORING_PROGRESS.md",
    "STRUCTURE_QUICK_REFERENCE.md",
    "QUICK_REFERENCE.md"
)

foreach ($doc in $obsoleteDocs) {
    Remove-SafeItem -Path $doc -Description "Obsolete documentation"
}

# Archive folder
Remove-SafeItem -Path "docs/archive" -Description "Archived documentation"

# ============================================
# PHASE 2: Delete Test/Debug Files
# ============================================
Write-Info ""
Write-Info "🧪 Phase 2: Cleaning test and debug files..."
Write-Info ""

$testFiles = @(
    "src/app/debug-role-switcher",
    "src/app/test-role-switcher",
    "scripts/restructure-project.sh",
    "scripts/restructure-project.ps1",
    "scripts/setup-local-build.bat",
    "scripts/setup-supabase.bat",
    "analyze_project.py"
)

foreach ($file in $testFiles) {
    Remove-SafeItem -Path $file -Description "Test/debug file"
}

# ============================================
# PHASE 3: Clean Build Artifacts
# ============================================
Write-Info ""
Write-Info "🏗️  Phase 3: Cleaning build artifacts..."
Write-Info ""

$buildArtifacts = @(
    ".next",
    "tsconfig.tsbuildinfo"
)

foreach ($artifact in $buildArtifacts) {
    Remove-SafeItem -Path $artifact -Description "Build artifact"
}

# ============================================
# PHASE 4: Clean Temporary Files
# ============================================
Write-Info ""
Write-Info "🗑️  Phase 4: Cleaning temporary files..."
Write-Info ""

# Find and remove .DS_Store files (Mac)
Get-ChildItem -Path . -Filter ".DS_Store" -Recurse -Force -ErrorAction SilentlyContinue | ForEach-Object {
    Remove-SafeItem -Path $_.FullName -Description "Mac temp file"
}

# Find and remove Thumbs.db files (Windows)
Get-ChildItem -Path . -Filter "Thumbs.db" -Recurse -Force -ErrorAction SilentlyContinue | ForEach-Object {
    Remove-SafeItem -Path $_.FullName -Description "Windows temp file"
}

# ============================================
# Summary
# ============================================
Write-Info ""
Write-Info "📊 Cleanup Summary"
Write-Info "=================="

if ($DryRun) {
    Write-Warning "This was a DRY RUN - no files were actually deleted"
} else {
    Write-Success "✓ Files deleted: $($stats.FilesDeleted)"
    Write-Success "✓ Folders deleted: $($stats.FoldersDeleted)"
    $spaceMB = [math]::Round($stats.SpaceSaved / 1MB, 2)
    Write-Success "✓ Space saved: $spaceMB MB"
    
    if (-not $NoBackup) {
        Write-Info ""
        Write-Info "📦 Backup created in: $backupDir"
        Write-Warning "⚠️  You can delete the backup folder after verifying everything works"
    }
}

Write-Info ""
Write-Info "✅ Cleanup complete!"
Write-Info ""
Write-Info "Next steps:"
Write-Info "1. Review REFACTORING_ACTION_PLAN.md"
Write-Info "2. Run: npm run build"
Write-Info "3. Run: npm run typecheck"
Write-Info "4. Start Phase 2: Fix RLS issues"
Write-Info ""
