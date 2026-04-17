# Source Directory Migration Script
# Generated automatically - review before running!

Write-Host "Starting src/ directory restructuring..." -ForegroundColor Cyan

# Phase 1: Create new directory structure
Write-Host "`nPhase 1: Creating new directory structure..." -ForegroundColor Yellow

New-Item -ItemType Directory -Force -Path "src/features/attendance/components" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/attendance/hooks" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/attendance/types" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/attendance/utils" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/behavior/components" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/behavior/hooks" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/behavior/types" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/behavior/utils" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/exits/components" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/exits/hooks" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/exits/types" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/exits/utils" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/students/components" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/students/hooks" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/students/types" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/students/utils" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/scanner/components" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/scanner/hooks" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/scanner/types" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/scanner/utils" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/auth/components" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/auth/hooks" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/auth/types" | Out-Null
New-Item -ItemType Directory -Force -Path "src/features/auth/utils" | Out-Null
New-Item -ItemType Directory -Force -Path "src/lib/api/client/hooks" | Out-Null
New-Item -ItemType Directory -Force -Path "src/lib/api/client/fetchers" | Out-Null
New-Item -ItemType Directory -Force -Path "src/lib/api/server/queries" | Out-Null
New-Item -ItemType Directory -Force -Path "src/lib/api/server/mutations" | Out-Null
New-Item -ItemType Directory -Force -Path "src/lib/database/schemas" | Out-Null
New-Item -ItemType Directory -Force -Path "src/lib/utils/date" | Out-Null
New-Item -ItemType Directory -Force -Path "src/lib/utils/format" | Out-Null
New-Item -ItemType Directory -Force -Path "src/lib/utils/validation" | Out-Null
New-Item -ItemType Directory -Force -Path "src/lib/utils/helpers" | Out-Null
New-Item -ItemType Directory -Force -Path "src/components/layout/header" | Out-Null
New-Item -ItemType Directory -Force -Path "src/components/layout/sidebar" | Out-Null
New-Item -ItemType Directory -Force -Path "src/components/layout/footer" | Out-Null
New-Item -ItemType Directory -Force -Path "src/components/navigation" | Out-Null
New-Item -ItemType Directory -Force -Path "src/components/shared" | Out-Null
New-Item -ItemType Directory -Force -Path "src/types/models" | Out-Null
New-Item -ItemType Directory -Force -Path "src/types/api" | Out-Null
New-Item -ItemType Directory -Force -Path "src/types/ui" | Out-Null

Write-Host "Directory structure created successfully" -ForegroundColor Green

# Phase 2: Move components to features
Write-Host "`nPhase 2: Moving components to features..." -ForegroundColor Yellow

# Behavior feature
if (Test-Path "src/components/behavior") {
    Write-Host "   Moving behavior components..."
    Get-ChildItem -Path "src/components/behavior" -Recurse -File | ForEach-Object {
        $dest = $_.FullName.Replace("src\components\behavior", "src\features\behavior\components")
        $destDir = Split-Path -Parent $dest
        New-Item -ItemType Directory -Force -Path $destDir | Out-Null
        Move-Item -Path $_.FullName -Destination $dest -Force
    }
    Remove-Item -Path "src/components/behavior" -Recurse -Force -ErrorAction SilentlyContinue
}

# Exits feature
if (Test-Path "src/components/exits") {
    Write-Host "   Moving exits components..."
    Get-ChildItem -Path "src/components/exits" -Recurse -File | ForEach-Object {
        $dest = $_.FullName.Replace("src\components\exits", "src\features\exits\components")
        $destDir = Split-Path -Parent $dest
        New-Item -ItemType Directory -Force -Path $destDir | Out-Null
        Move-Item -Path $_.FullName -Destination $dest -Force
    }
    Remove-Item -Path "src/components/exits" -Recurse -Force -ErrorAction SilentlyContinue
}

# Students feature
if (Test-Path "src/components/students") {
    Write-Host "   Moving students components..."
    Get-ChildItem -Path "src/components/students" -Recurse -File | ForEach-Object {
        $dest = $_.FullName.Replace("src\components\students", "src\features\students\components")
        $destDir = Split-Path -Parent $dest
        New-Item -ItemType Directory -Force -Path $destDir | Out-Null
        Move-Item -Path $_.FullName -Destination $dest -Force
    }
    Remove-Item -Path "src/components/students" -Recurse -Force -ErrorAction SilentlyContinue
}

# Scanner feature
if (Test-Path "src/components/scanner") {
    Write-Host "   Moving scanner components..."
    Get-ChildItem -Path "src/components/scanner" -Recurse -File | ForEach-Object {
        $dest = $_.FullName.Replace("src\components\scanner", "src\features\scanner\components")
        $destDir = Split-Path -Parent $dest
        New-Item -ItemType Directory -Force -Path $destDir | Out-Null
        Move-Item -Path $_.FullName -Destination $dest -Force
    }
    Remove-Item -Path "src/components/scanner" -Recurse -Force -ErrorAction SilentlyContinue
}

# Auth feature
if (Test-Path "src/components/auth") {
    Write-Host "   Moving auth components..."
    Get-ChildItem -Path "src/components/auth" -Recurse -File | ForEach-Object {
        $dest = $_.FullName.Replace("src\components\auth", "src\features\auth\components")
        $destDir = Split-Path -Parent $dest
        New-Item -ItemType Directory -Force -Path $destDir | Out-Null
        Move-Item -Path $_.FullName -Destination $dest -Force
    }
    Remove-Item -Path "src/components/auth" -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "Components moved to features successfully" -ForegroundColor Green

# Phase 3: Reorganize lib
Write-Host "`nPhase 3: Reorganizing lib directory..." -ForegroundColor Yellow

# Move queries
if (Test-Path "src/lib/queries") {
    Write-Host "   Moving queries..."
    Get-ChildItem -Path "src/lib/queries" -File | Move-Item -Destination "src/lib/api/server/queries/" -Force
    Remove-Item -Path "src/lib/queries" -Recurse -Force -ErrorAction SilentlyContinue
}

# Move actions to mutations
if (Test-Path "src/lib/actions") {
    Write-Host "   Moving actions to mutations..."
    Get-ChildItem -Path "src/lib/actions" -File | Move-Item -Destination "src/lib/api/server/mutations/" -Force
    Remove-Item -Path "src/lib/actions" -Recurse -Force -ErrorAction SilentlyContinue
}

# Move lib hooks to root hooks
if (Test-Path "src/lib/hooks") {
    Write-Host "   Moving lib hooks to root hooks..."
    Get-ChildItem -Path "src/lib/hooks" -File | Move-Item -Destination "src/hooks/" -Force
    Remove-Item -Path "src/lib/hooks" -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "Lib reorganized successfully" -ForegroundColor Green

# Phase 4: Delete deprecated code
Write-Host "`nPhase 4: Deleting deprecated code..." -ForegroundColor Yellow

if (Test-Path "src/lib/data-provider") {
    Write-Host "   Deleting data-provider..."
    Remove-Item -Path "src/lib/data-provider" -Recurse -Force
}

Write-Host "Deprecated code removed successfully" -ForegroundColor Green

Write-Host "`nMigration complete!" -ForegroundColor Green
Write-Host "`nIMPORTANT: You must now update all import paths!" -ForegroundColor Yellow
Write-Host "See docs/refactoring/SRC_RESTRUCTURING_PLAN.md for details" -ForegroundColor Yellow
Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "1. Update tsconfig.json with new path aliases"
Write-Host "2. Update import statements in all files"
Write-Host "3. Run: npm run typecheck"
Write-Host "4. Run: npm run build"
Write-Host "5. Run: npm run dev"
