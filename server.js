/**
 * 🚀 ULTRA-FAST HTTPS Server for Next.js Development
 * NVIDIA-level optimizations for blazing speed
 */

const { createServer } = require('https');
const { parse } = require('url');
const next = require('next');
const fs = require('fs');
const path = require('path');
const os = require('os');
const qrcode = require('qrcode-terminal');

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = process.env.PORT || 2035;

// 🔥 Ultra-optimized Next.js initialization
// Supports symlinked .next directory for network drive speed optimization
const app = next({ 
  dev, 
  hostname, 
  port,
  turbo: true, // Enable Turbopack if available
  conf: {
    compress: false, // Disable in dev for speed
    generateEtags: false, // Skip ETag generation
    poweredByHeader: false,
    reactStrictMode: false, // Faster renders in dev
    // Use .next (supports symlinks for network drive optimization)
    distDir: '.next',
  }
});
const handle = app.getRequestHandler();

// Check if certificates exist
const certsDir = path.join(__dirname, 'certs');
const certPath = path.join(certsDir, 'localhost.pem');
const keyPath = path.join(certsDir, 'localhost-key.pem');

if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
  console.error('\n❌ SSL certificates not found!');
  console.error('\nPlease run the setup script first:');
  console.error('  PowerShell: .\\setup-https.ps1');
  console.error('  macOS/Linux: ./setup-https.sh\n');
  process.exit(1);
}

// 🚀 HTTPS options with aggressive optimizations
const httpsOptions = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
  // Aggressive network optimizations
  keepAlive: true,
  keepAliveTimeout: 120000, // 2 minutes
  maxHeaderSize: 32768, // 32KB for larger headers
  requestTimeout: 0, // No timeout in dev
  // TLS optimizations
  honorCipherOrder: true,
  sessionTimeout: 300, // 5 minutes
  // HTTP/2 would be here but Node's https doesn't support it directly
};

// Helper to get network interfaces
function getNetworkAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push({
          address: iface.address,
          name: name,
          mac: iface.mac
        });
      }
    }
  }
  
  return addresses;
}

app.prepare().then(() => {
  const server = createServer(httpsOptions, async (req, res) => {
    try {
      // 🔥 Minimal CORS headers (only what's needed)
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With, Content-Type, Authorization');
      
      // Fast OPTIONS handling
      if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
      }
      
      // Skip URL parsing overhead when possible
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error:', req.url, err.message);
      res.statusCode = 500;
      res.end('Internal server error');
    }
  });
  
  // 🚀 Aggressive server optimizations
  server.keepAliveTimeout = 120000; // 2 minutes
  server.headersTimeout = 125000; // Slightly higher than keepAlive
  server.maxHeadersCount = 100; // Reasonable limit
  server.timeout = 0; // No timeout in dev
  
  server
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, '0.0.0.0', () => {
      const addresses = getNetworkAddresses();
      const networkUrl = addresses.length > 0 ? `https://${addresses[0].address}:${port}` : null;
      
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🔒 HTTPS Development Server');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`\n  Local:   https://localhost:${port}`);
      if (networkUrl) {
        console.log(`  Network: ${networkUrl}`);
        console.log(`\n  📱 Scan QR Code to open on mobile:\n`);
        qrcode.generate(networkUrl, { small: true });
      }
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    });
});
