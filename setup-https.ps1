# HTTPS Development Setup Script for Windows
# Generates self-signed SSL certificates for local development

Write-Host "`n🔒 Setting up HTTPS for local development...`n" -ForegroundColor Cyan

$certsDir = Join-Path $PSScriptRoot "certs"
$certPath = Join-Path $certsDir "localhost.pem"
$keyPath = Join-Path $certsDir "localhost-key.pem"

# Create certs directory if it doesn't exist
if (-not (Test-Path $certsDir)) {
    New-Item -ItemType Directory -Path $certsDir | Out-Null
    Write-Host "✓ Created certs directory" -ForegroundColor Green
}

# Check if certificates already exist
if ((Test-Path $certPath) -and (Test-Path $keyPath)) {
    Write-Host "✓ SSL certificates already exist" -ForegroundColor Green
    Write-Host "`nCertificates location:" -ForegroundColor Yellow
    Write-Host "  $certPath"
    Write-Host "  $keyPath"
    Write-Host "`nYou can now run: npm run dev:https`n" -ForegroundColor Cyan
    exit 0
}

# Try to use mkcert (recommended)
Write-Host "Checking for mkcert..." -ForegroundColor Yellow
$mkcertPath = Get-Command mkcert -ErrorAction SilentlyContinue

if ($mkcertPath) {
    Write-Host "✓ Found mkcert, generating certificates..." -ForegroundColor Green
    
    # Install local CA if not already installed
    & mkcert -install 2>&1 | Out-Null
    
    # Generate certificates
    Push-Location $certsDir
    & mkcert -key-file localhost-key.pem -cert-file localhost.pem localhost 127.0.0.1 ::1
    Pop-Location
    
    if ((Test-Path $certPath) -and (Test-Path $keyPath)) {
        Write-Host "`n✅ SSL certificates generated successfully with mkcert!" -ForegroundColor Green
        Write-Host "`nCertificates location:" -ForegroundColor Yellow
        Write-Host "  $certPath"
        Write-Host "  $keyPath"
        Write-Host "`nYou can now run: npm run dev:https`n" -ForegroundColor Cyan
        exit 0
    }
} else {
    Write-Host "⚠ mkcert not found, will use OpenSSL fallback" -ForegroundColor Yellow
    Write-Host "`nTo install mkcert (recommended):" -ForegroundColor Cyan
    Write-Host "  choco install mkcert" -ForegroundColor White
    Write-Host "  or download from: https://github.com/FiloSottile/mkcert/releases`n" -ForegroundColor White
}

# Fallback to OpenSSL
Write-Host "Checking for OpenSSL..." -ForegroundColor Yellow
$opensslPath = Get-Command openssl -ErrorAction SilentlyContinue

if ($opensslPath) {
    Write-Host "✓ Found OpenSSL, generating certificates..." -ForegroundColor Green
    
    # Generate private key
    & openssl genrsa -out $keyPath 2048 2>&1 | Out-Null
    
    # Generate certificate
    $subject = "/C=US/ST=Development/L=Local/O=Development/CN=localhost"
    & openssl req -new -x509 -key $keyPath -out $certPath -days 365 -subj $subject 2>&1 | Out-Null
    
    if ((Test-Path $certPath) -and (Test-Path $keyPath)) {
        Write-Host "`n✅ SSL certificates generated successfully with OpenSSL!" -ForegroundColor Green
        Write-Host "`n⚠ Note: Your browser will show a security warning because this is a self-signed certificate." -ForegroundColor Yellow
        Write-Host "   Click 'Advanced' and 'Proceed to localhost' to continue.`n" -ForegroundColor Yellow
        Write-Host "Certificates location:" -ForegroundColor Yellow
        Write-Host "  $certPath"
        Write-Host "  $keyPath"
        Write-Host "`nYou can now run: npm run dev:https`n" -ForegroundColor Cyan
        exit 0
    }
} else {
    Write-Host "`n❌ Neither mkcert nor OpenSSL found!" -ForegroundColor Red
    Write-Host "`nPlease install one of the following:`n" -ForegroundColor Yellow
    Write-Host "Option 1 (Recommended): Install mkcert" -ForegroundColor Cyan
    Write-Host "  choco install mkcert" -ForegroundColor White
    Write-Host "  or download from: https://github.com/FiloSottile/mkcert/releases`n" -ForegroundColor White
    Write-Host "Option 2: Install OpenSSL" -ForegroundColor Cyan
    Write-Host "  choco install openssl" -ForegroundColor White
    Write-Host "  or download from: https://slproweb.com/products/Win32OpenSSL.html`n" -ForegroundColor White
    exit 1
}

Write-Host "`n❌ Failed to generate certificates!" -ForegroundColor Red
exit 1
