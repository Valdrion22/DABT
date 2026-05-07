/** @type {import('next').NextConfig} */
const path = require('path');
const os = require('os');

const nextConfig = {
  /**
   * Turbopack configuration for Next.js 16
   */
  turbopack: {
    // Disable slow filesystem warning (false positive with network drives)
    // Webpack cache already on C: drive, actual builds are fast
  },
  
  /**
   * Use default .next directory
   * NOTE: Turbopack has path resolution bugs with absolute/symlinked distDir
   * Webpack cache already uses C: drive temp (see webpack config below)
   * 
   * .next is a junction to C:\Users\LAB2\AppData\Local\Temp\dabt-next (local SSD)
   * Slow filesystem warning is false positive - benchmark runs before junction resolves
   */
  distDir: '.next',

  /**
   * Allow dev origins for network access (all private IP ranges)
   */
  allowedDevOrigins: [
    // Existing IPs
    '192.168.1.109', '192.168.1.169:2035', '192.168.1.169', '192.168.1.104', 
    '192.168.1.74', '192.168.1.115', '192.168.1.114', '192.168.1.150', 
    '192.168.1.125', '192.168.1.134', '192.168.1.113', '192.168.1.101', 
    '192.168.1.110', '192.168.1.164', '169.254.154.181', '192.168.1.103',
    '192.168.1.137', '192.168.1.243', '192.168.225.70', '192.168.1.107',
    // New IPs
    '192.168.229.54', '192.168.233.222',
    // Allow all common private ranges (wildcard not supported, but CORS headers handle it)
  ],

  /**
   * Performance options
   */
  reactStrictMode: false, // Disable in dev for faster renders
  generateEtags: false, // Skip ETag generation in dev
  compress: false, // Skip compression in dev (faster)
  poweredByHeader: false,
  
  /**
   * Security headers for production and development
   */
  async headers() {
    try {
      const isDev = process.env.NODE_ENV === 'development';
      
      // In development, allow local network IPs for testing
      // In production, restrict to same origin
      const allowedOrigins = isDev 
        ? process.env.ALLOWED_DEV_ORIGINS || 'http://localhost:3000'
        : process.env.NEXT_PUBLIC_APP_URL || 'https://dabtedu.vercel.app';

      return [
        {
          source: '/api/:path*',
          headers: [
            {
              key: 'Content-Type',
              value: 'application/json; charset=utf-8'
            },
            {
              key: 'Access-Control-Allow-Origin',
              value: allowedOrigins
            },
            {
              key: 'Access-Control-Allow-Methods',
              value: 'GET, POST, PUT, DELETE, OPTIONS'
            },
            {
              key: 'Access-Control-Allow-Headers',
              value: 'X-Requested-With, Content-Type, Authorization, X-CSRF-Token'
            },
            {
              key: 'Access-Control-Allow-Credentials',
              value: 'true'
            },
          ],
        },
        {
          source: '/:path*',
          headers: [
            {
              key: 'Content-Type',
              value: 'text/html; charset=utf-8'
            },
            {
              key: 'X-Frame-Options',
              value: 'DENY'
            },
            {
              key: 'X-Content-Type-Options',
              value: 'nosniff'
            },
            {
              key: 'X-XSS-Protection',
              value: '1; mode=block'
            },
            {
              key: 'Referrer-Policy',
              value: 'strict-origin-when-cross-origin'
            },
            {
              key: 'Permissions-Policy',
              value: 'camera=(self), microphone=(), geolocation=(), payment=()'
            },
            // HSTS: Force HTTPS in production
            ...(process.env.NODE_ENV === 'production' ? [{
              key: 'Strict-Transport-Security',
              value: 'max-age=31536000; includeSubDomains; preload'
            }] : []),
            // Content Security Policy
            {
              key: 'Content-Security-Policy',
              value: [
                "default-src 'self'",
                "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // unsafe-eval needed for Next.js dev
                "style-src 'self' 'unsafe-inline'",
                "img-src 'self' data: blob: https:",
                "font-src 'self' data:",
                "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
                "frame-ancestors 'none'",
                "base-uri 'self'",
                "form-action 'self'",
              ].join('; ')
            },
          ].filter(Boolean),
        },
        {
          source: '/dashboard/scanner/:path*',
          headers: [
            {
              key: 'Permissions-Policy',
              value: 'camera=(self), microphone=()'
            },
          ],
        },
      ];
    } catch (error) {
      console.error('[Next.js Config] Error in headers():', error);
      return [];
    }
  },
  
  /**
   * Experimental Next.js options
   */
  experimental: {
    optimizePackageImports: [
      'lucide-react',
    ],
    optimizeCss: false, // Always disabled in dev
    webpackBuildWorker: true, // Parallel webpack builds
    cpus: 8, // Use all CPU cores
    workerThreads: true,
    esmExternals: true,
    // Precompile frequently used API routes
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  
  /**
   * Dev-mode settings
   */
  onDemandEntries: {
    maxInactiveAge: 120 * 1000, // 2 minutes - keep pages hot
    pagesBufferLength: 10, // Cache more pages in memory
  },
  
  // PERFORMANCE FIX: Disable dev indicator to reduce visual noise
  devIndicators: {
    buildActivity: false,        // Hide "Compiling..." badge
    buildActivityPosition: 'bottom-right',
    appIsrStatus: false,         // Hide ISR status
  },
  
  // Webpack optimizations
  webpack: (config, { dev, isServer }) => {
    if (dev) {
      // Disable source maps in dev for faster builds
      config.devtool = false;
      
      // Aggressive caching - use LOCAL temp directory (not network drive)
      const cacheDir = process.env.LOCALAPPDATA 
        ? path.join(process.env.LOCALAPPDATA, 'Temp', 'dabt-next-cache', 'webpack')
        : path.join(os.tmpdir(), 'dabt-next-cache', 'webpack');
      
      config.cache = {
        type: 'filesystem',
        cacheDirectory: cacheDir,
        compression: false, // Faster cache writes
        maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
        buildDependencies: {
          config: [__filename],
        },
        store: 'pack', // Faster cache storage
        profile: false,
        idleTimeout: 60000,
        idleTimeoutForInitialStore: 0,
        idleTimeoutAfterLargeChanges: 1000,
      };
      
      // Optimize module resolution
      config.resolve.symlinks = false;
      config.resolve.cacheWithContext = false;
      
      // Faster rebuilds with aggressive snapshot settings
      config.snapshot = {
        managedPaths: [/^(.+?[\\/]node_modules[\\/])/],
        immutablePaths: [],
        buildDependencies: {
          hash: true,
          timestamp: false,
        },
        module: {
          timestamp: true,
          hash: false,
        },
        resolve: {
          timestamp: true,
          hash: false,
        },
        resolveBuildDependencies: {
          timestamp: true,
          hash: false,
        },
      };
      
      // Reduce filesystem checks
      config.watchOptions = {
        ignored: ['**/node_modules/**', '**/.git/**', '**/.next/**'],
        aggregateTimeout: 300,
        poll: false, // Use native file watching (faster)
      };
      
      // Optimize module concatenation
      config.optimization = {
        ...config.optimization,
        removeAvailableModules: false,
        removeEmptyChunks: false,
        splitChunks: false,
        minimize: false,
        usedExports: false,
        innerGraph: false,
        providedExports: false,
        sideEffects: false,
      };
    }
    
    return config;
  },
  
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },
  
  images: {
    formats: ['image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96],
    minimumCacheTTL: 60,
    dangerouslyAllowSVG: true,
    contentDispositionType: 'inline',
  },
};

module.exports = nextConfig;
