import { Metadata } from 'next';

interface GenerateMetadataProps {
  title: string;
  description: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
  keywords?: string[];
}

export function generateMetadata({
  title,
  description,
  path = '/opengraph-image',
  image,
  noIndex = false,
  keywords = [],
}: GenerateMetadataProps): Metadata {
  const url = `https://dabtedu.vercel.app${path}`;
  
  return {
    title,
    description,
    keywords: [
      'dabt',
      'dabt edu',
      'dabtedu',
      'school management',
      'Oman education',
      ...keywords,
    ],
    openGraph: {
      title,
      description,
      url,
      siteName: 'Dabt Edu',
      images: image
        ? [
            {
              url: image,
              width: 1200,
              height: 630,
              alt: title,
            },
          ]
        : [],
      locale: 'ar_OM',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: image ? [image] : [],
    },
    alternates: {
      canonical: url,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
  };
}

// Helper for generating page-specific metadata
export const pageMetadata = {
  home: generateMetadata({
    title: 'Dabt Edu - School Management System | DABT Education Platform',
    description: 'Modern school management system for Omani schools. Track attendance with QR codes, manage student behavior, and keep parents informed.',
    path: '/',
  }),
  
  login: generateMetadata({
    title: 'Login',
    description: 'Sign in to Dabt Edu school management system',
    path: '/login',
  }),
  
  dashboard: generateMetadata({
    title: 'Dashboard',
    description: 'Dabt Edu dashboard - Manage your school efficiently',
    path: '/dashboard',
    noIndex: true,
  }),
  
  attendance: generateMetadata({
    title: 'Attendance Management',
    description: 'Track student attendance with QR codes and real-time monitoring',
    path: '/dashboard/attendance',
    noIndex: true,
  }),
  
  behavior: generateMetadata({
    title: 'Behavior Management',
    description: 'Log and track student behavior incidents',
    path: '/dashboard/behavior',
    noIndex: true,
  }),
};
