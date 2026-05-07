import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from './providers';
import { LanguageProvider } from '@/contexts/language-context';
import { ViewportFix } from '@/components/viewport-fix';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://dabt.om'),
  title: {
    default: 'Dabt - School Safety Intelligence Platform',
    template: '%s | Dabt',
  },
  description: 'Track student movement and safety in Omani government schools',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Dabt',
  },
  openGraph: {
    type: 'website',
    locale: 'ar_OM',
    alternateLocale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://dabt.om',
    siteName: 'Dabt',
    title: 'Dabt - School Safety Intelligence Platform',
    description: 'Track student movement and safety in Omani government schools',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dabt - School Safety Intelligence Platform',
    description: 'Track student movement and safety in Omani government schools',
  },
  robots: {
    index: false, // Don't index school management system
    follow: false,
  },
};

export const viewport: Viewport = {
  themeColor: '#8B5CF6',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta httpEquiv="Content-Type" content="text/html; charset=UTF-8" />
        <meta name="google-site-verification" content="5JZQSpJ_Biwc5i2W54v3RiqobXUMHUvVxV_Cqa6wX4E" />
        <link rel="preload" href="/fonts/Thmanyah-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Thmanyah-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Thmanyah-Medium.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var lang = localStorage.getItem('dabt_language') || 'ar';
                  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
                  document.documentElement.lang = lang;
                } catch (e) {
                  document.documentElement.dir = 'rtl';
                  document.documentElement.lang = 'ar';
                }
              })();
            `,
          }}
        />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <ViewportFix />
        <LanguageProvider>
          <Providers>{children}</Providers>
        </LanguageProvider>
      </body>
    </html>
  );
}
