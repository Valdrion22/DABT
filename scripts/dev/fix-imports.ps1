# Fix Import Paths Script
# Automatically updates import statements to new structure

Write-Host "Fixing import paths..." -ForegroundColor Cyan

$replacements = @{
    # Queries
    "@/lib/queries/students" = "@/queries/students"
    "@/lib/queries/behavior" = "@/queries/behavior"
    "@/lib/queries/exits" = "@/queries/exits"
    "@/lib/queries/attendance" = "@/queries/attendance"
    "@/lib/queries/dashboard-stats" = "@/queries/dashboard-stats"
    
    # Actions -> Mutations
    "@/lib/actions/behavior" = "@/mutations/behavior"
    "@/lib/actions/exits" = "@/mutations/exits"
    "@/lib/actions/attendance" = "@/mutations/attendance"
    "@/lib/actions/students" = "@/mutations/students"
    
    # Hooks
    "@/lib/hooks/use-teacher-data" = "@/hooks/use-teacher-data"
    "@/lib/hooks/use-principal-data" = "@/hooks/use-principal-data"
    "@/lib/hooks/use-realtime-stats" = "@/hooks/use-realtime-stats"
    "@/lib/hooks/use-realtime-attendance" = "@/hooks/use-realtime-attendance"
    "@/lib/hooks/use-realtime-behavior" = "@/hooks/use-realtime-behavior"
    "@/lib/hooks/use-language" = "@/hooks/use-language"
    "@/lib/hooks/use-tab-visibility" = "@/hooks/use-tab-visibility"
    
    # Feature components - Behavior
    "@/components/behavior/wizard" = "@/features/behavior/components/wizard"
    "@/components/behavior/" = "@/features/behavior/components/"
    
    # Feature components - Exits
    "@/components/exits/wizard" = "@/features/exits/components/wizard"
    "@/components/exits/" = "@/features/exits/components/"
    
    # Feature components - Students
    "@/components/students/student-card" = "@/features/students/components/student-card"
    "@/components/students/student-list-item" = "@/features/students/components/student-list-item"
    "@/components/students/student-profile-modal" = "@/features/students/components/student-profile-modal"
    "@/components/students/" = "@/features/students/components/"
    
    # Feature components - Scanner
    "@/components/scanner/camera" = "@/features/scanner/components/camera"
    "@/components/scanner/dock" = "@/features/scanner/components/dock"
    "@/components/scanner/overlays" = "@/features/scanner/components/overlays"
    "@/components/scanner/dev" = "@/features/scanner/components/dev"
    "@/components/scanner/" = "@/features/scanner/components/"
    
    # Feature components - Auth
    "@/components/auth/" = "@/features/auth/components/"
}

$fileCount = 0
$updateCount = 0

# Get all TypeScript and TSX files
$files = Get-ChildItem -Path "src" -Include *.ts,*.tsx -Recurse -File

foreach ($file in $files) {
    $fileCount++
    $content = Get-Content -Path $file.FullName -Raw
    $originalContent = $content
    $fileUpdated = $false
    
    foreach ($old in $replacements.Keys) {
        $new = $replacements[$old]
        if ($content -match [regex]::Escape($old)) {
            $content = $content -replace [regex]::Escape($old), $new
            $fileUpdated = $true
        }
    }
    
    if ($fileUpdated) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        $updateCount++
        Write-Host "Updated: $($file.FullName.Replace((Get-Location).Path + '\', ''))" -ForegroundColor Green
    }
}

Write-Host "`nImport fix complete!" -ForegroundColor Green
Write-Host "Files scanned: $fileCount" -ForegroundColor Cyan
Write-Host "Files updated: $updateCount" -ForegroundColor Cyan
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Run: npm run typecheck"
Write-Host "2. Fix any remaining import errors manually"
Write-Host "3. Run: npm run build"
Write-Host "4. Run: npm run dev"
