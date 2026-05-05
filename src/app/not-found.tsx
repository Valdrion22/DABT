import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: '404 - Page Not Found',
  description: 'The page you are looking for does not exist on Dabt Edu.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-100 px-4">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-purple-600">404</h1>
        <h2 className="text-3xl font-semibold text-gray-800 mt-4 mb-2">
          Page Not Found
        </h2>
        <p className="text-xl text-gray-600 mb-2">
          الصفحة غير موجودة
        </p>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/"
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Go Home
          </Link>
          <Link
            href="/dashboard"
            className="px-6 py-3 bg-white text-purple-600 border-2 border-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
          >
            Dashboard
          </Link>
        </div>
        <div className="mt-12 text-sm text-gray-500">
          <p>Looking for something specific?</p>
          <div className="mt-4 flex gap-4 justify-center flex-wrap">
            <Link href="/login" className="text-purple-600 hover:underline">
              Login
            </Link>
            <Link href="/about" className="text-purple-600 hover:underline">
              About
            </Link>
            <Link href="/features" className="text-purple-600 hover:underline">
              Features
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
