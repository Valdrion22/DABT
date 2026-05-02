# DABT Comprehensive E2E Test Runner
# Tests all roles, all pages, all buttons with screenshots

Write-Host "🚀 Starting DABT Comprehensive E2E Tests" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check if dev server is running
try {
    $response = Invoke-WebRequest -Uri "http://localhost:2035" -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✅ Dev server already running" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Dev server not running on port 2035" -ForegroundColor Yellow
    Write-Host "Please start dev server manually: npm run dev" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

# Clean old test results
Write-Host ""
Write-Host "🧹 Cleaning old test results..." -ForegroundColor Yellow
if (Test-Path "test-results/screenshots") {
    Remove-Item -Recurse -Force "test-results/screenshots"
}
if (Test-Path "playwright-report") {
    Remove-Item -Recurse -Force "playwright-report"
}
New-Item -ItemType Directory -Force -Path "test-results/screenshots" | Out-Null

# Run comprehensive tests
Write-Host ""
Write-Host "🧪 Running comprehensive tests..." -ForegroundColor Cyan
Write-Host "   - 6 user roles" -ForegroundColor Gray
Write-Host "   - 29 dashboard routes" -ForegroundColor Gray
Write-Host "   - All buttons clicked" -ForegroundColor Gray
Write-Host "   - Screenshots captured" -ForegroundColor Gray
Write-Host ""

npx playwright test e2e/comprehensive-test.spec.ts --reporter=list,html

$testExitCode = $LASTEXITCODE

# Generate summary
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
if ($testExitCode -eq 0) {
    Write-Host "✅ All tests passed!" -ForegroundColor Green
} else {
    Write-Host "❌ Some tests failed (exit code: $testExitCode)" -ForegroundColor Red
}

Write-Host ""
Write-Host "📊 Test Results:" -ForegroundColor Cyan
Write-Host "   - HTML Report: playwright-report/index.html" -ForegroundColor Gray
Write-Host "   - Screenshots: test-results/screenshots/" -ForegroundColor Gray
Write-Host ""
Write-Host "To view report: npx playwright show-report" -ForegroundColor Yellow
Write-Host ""

exit $testExitCode
