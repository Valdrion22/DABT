import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from './providers';
import { LanguageProvider } from '@/contexts/language-context';
import { ViewportFix } from '@/components/viewport-fix';

export const metadata: Metadata = {
  title: 'Dabt - School Safety Intelligence Platform',
  description: 'Track student movement and safety in Omani government schools',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Dabt',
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
        <meta name="google-site-verification" content="5JZQSpJ_Biwc5i2W54v3RiqobXUMHUvVxV_Cqa6wX4E" />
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
