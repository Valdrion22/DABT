# Restart Development Server with Clean Cache
# This script stops the server, cleans the cache, and restarts

Write-Host "🛑 Stopping development server..." -ForegroundColor Yellow

# Kill any running Next.js processes
Get-Process -Name node -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "*node.exe*" } | Stop-Process -Force

Write-Host "🧹 Cleaning Next.js cache..." -ForegroundColor Yellow

# Remove .next directory
if (Test-Path ".next") {
    Remove-Item -Recurse -Force ".next"
    Write-Host "✅ Removed .next directory" -ForegroundColor Green
}

# Remove node_modules/.cache if it exists
if (Test-Path "node_modules/.cache") {
    Remove-Item -Recurse -Force "node_modules/.cache"
    Write-Host "✅ Removed node_modules/.cache" -ForegroundColor Green
}

Write-Host ""
Write-Host "✨ Cache cleaned! Now run: npm run dev" -ForegroundColor Green
Write-Host ""
