/**
 * Generate self-signed SSL certificates for local HTTPS development
 * Uses Node.js built-in crypto module (no external dependencies needed)
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const certsDir = path.join(__dirname, 'certs');
const certPath = path.join(certsDir, 'localhost.pem');
const keyPath = path.join(certsDir, 'localhost-key.pem');

console.log('\n🔒 Setting up HTTPS for local development...\n');

// Create certs directory if it doesn't exist
if (!fs.existsSync(certsDir)) {
  fs.mkdirSync(certsDir, { recursive: true });
  console.log('✓ Created certs directory');
}

// Check if certificates already exist
if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
  console.log('✓ SSL certificates already exist');
  console.log('\nCertificates location:');
  console.log(`  ${certPath}`);
  console.log(`  ${keyPath}`);
  console.log('\nYou can now run: npm run dev:https\n');
  process.exit(0);
}

// Try to find OpenSSL in common Windows locations
const possibleOpenSSLPaths = [
  'openssl', // In PATH
  'C:\\Program Files\\OpenSSL-Win64\\bin\\openssl.exe',
  'C:\\Program Files (x86)\\OpenSSL-Win32\\bin\\openssl.exe',
  'C:\\OpenSSL-Win64\\bin\\openssl.exe',
  'C:\\OpenSSL-Win32\\bin\\openssl.exe',
  // Git for Windows includes OpenSSL
  'C:\\Program Files\\Git\\usr\\bin\\openssl.exe',
  'C:\\Program Files (x86)\\Git\\usr\\bin\\openssl.exe',
];

let opensslCmd = null;

for (const opensslPath of possibleOpenSSLPaths) {
  try {
    execSync(`"${opensslPath}" version`, { stdio: 'ignore' });
    opensslCmd = opensslPath;
    console.log(`✓ Found OpenSSL at: ${opensslPath}`);
    break;
  } catch (e) {
    // Continue to next path
  }
}

if (!opensslCmd) {
  console.error('\n❌ OpenSSL not found!');
  console.error('\nOpenSSL is required to generate SSL certificates.');
  console.error('\nOptions to install OpenSSL:\n');
  console.error('1. Install Git for Windows (includes OpenSSL):');
  console.error('   https://git-scm.com/download/win\n');
  console.error('2. Install OpenSSL directly:');
  console.error('   https://slproweb.com/products/Win32OpenSSL.html\n');
  console.error('3. Use Chocolatey:');
  console.error('   choco install openssl\n');
  process.exit(1);
}

try {
  console.log('Generating SSL certificates...');
  
  // Generate private key
  execSync(`"${opensslCmd}" genrsa -out "${keyPath}" 2048`, { stdio: 'ignore' });
  console.log('✓ Generated private key');
  
  // Generate certificate
  const subject = '/C=US/ST=Development/L=Local/O=Development/CN=localhost';
  execSync(
    `"${opensslCmd}" req -new -x509 -key "${keyPath}" -out "${certPath}" -days 365 -subj "${subject}"`,
    { stdio: 'ignore' }
  );
  console.log('✓ Generated certificate');
  
  console.log('\n✅ SSL certificates generated successfully!\n');
  console.log('⚠️  Note: Your browser will show a security warning because this is a self-signed certificate.');
  console.log('   Click "Advanced" and "Proceed to localhost" to continue.\n');
  console.log('Certificates location:');
  console.log(`  ${certPath}`);
  console.log(`  ${keyPath}`);
  console.log('\nYou can now run: npm run dev:https\n');
  
} catch (error) {
  console.error('\n❌ Failed to generate certificates!');
  console.error(error.message);
  process.exit(1);
}
