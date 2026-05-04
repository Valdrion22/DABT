/**
 * Mode-aware instruction text
 */

interface InstructionsProps {
  text: string;
  locale: 'en' | 'ar';
}

export function Instructions({ text, locale }: InstructionsProps) {
  return (
    <div className="px-4 py-6 text-center">
      <p
        className="text-base leading-relaxed"
        style={{ color: 'var(--text-secondary)' }}
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
      >
        {text}
      </p>
    </div>
  );
}
