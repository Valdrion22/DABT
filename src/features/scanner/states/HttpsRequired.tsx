/**
 * HTTPS requirement state
 */

import { ShieldAlert } from 'lucide-react';

interface HttpsRequiredProps {
  locale: 'en' | 'ar';
}

export function HttpsRequired({ locale }: HttpsRequiredProps) {
  const content = {
    en: {
      title: 'HTTPS Required',
      description:
        'Camera access requires a secure connection. Please use HTTPS or run on localhost.',
      command: 'npm run dev:https',
      hint: 'Run this command to start with HTTPS',
    },
    ar: {
      title: 'يتطلب HTTPS',
      description:
        'يتطلب الوصول إلى الكاميرا اتصالاً آمنًا. يرجى استخدام HTTPS أو التشغيل على localhost.',
      command: 'npm run dev:https',
      hint: 'قم بتشغيل هذا الأمر للبدء باستخدام HTTPS',
    },
  };

  const text = content[locale];

  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div
        className="flex max-w-sm flex-col items-center gap-6 rounded-[20px] border p-8 text-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--bg-muted)' }}
        >
          <ShieldAlert
            className="h-8 w-8"
            style={{ color: 'var(--text-secondary)' }}
          />
        </div>

        <div className="space-y-2">
          <h3
            className="text-md font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {text.title}
          </h3>
          <p
            className="text-sm leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            {text.description}
          </p>
        </div>

        <div className="w-full space-y-2">
          <code
            className="block rounded-[10px] px-4 py-3 font-mono text-sm"
            style={{
              backgroundColor: 'var(--bg-muted)',
              color: 'var(--text-primary)',
            }}
          >
            {text.command}
          </code>
          <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
            {text.hint}
          </p>
        </div>
      </div>
    </div>
  );
}
