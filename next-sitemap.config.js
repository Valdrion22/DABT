/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.SITE_URL || 'https://dabtedu.vercel.app',
  generateRobotsTxt: true,
  generateIndexSitemap: false,
  exclude: [
    '/dashboard/*',
    '/api/*',
    '/admin/*',
    '/server-sitemap.xml',
  ],
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard/', '/api/', '/admin/'],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: ['/dashboard/', '/api/'],
      },
      {
        userAgent: 'Googlebot-Image',
        allow: '/',
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: ['/dashboard/', '/api/'],
      },
    ],
    additionalSitemaps: [
      'https://dabtedu.vercel.app/sitemap.xml',
    ],
  },
  transform: async (config, path) => {
    // Custom priority and changefreq based on path
    let priority = 0.7;
    let changefreq = 'monthly';

    if (path === '/') {
      priority = 1.0;
      changefreq = 'daily';
    } else if (path === '/login') {
      priority = 0.8;
      changefreq = 'monthly';
    } else if (path.startsWith('/about') || path.startsWith('/features')) {
      priority = 0.7;
      changefreq = 'monthly';
    }

    return {
      loc: path,
      changefreq,
      priority,
      lastmod: new Date().toISOString(),
      alternateRefs: [
        {
          href: `https://dabtedu.vercel.app${path}`,
          hreflang: 'ar',
        },
        {
          href: `https://dabtedu.vercel.app/en${path}`,
          hreflang: 'en',
        },
        {
          href: `https://dabtedu.vercel.app${path}`,
          hreflang: 'x-default',
        },
      ],
    };
  },
};
