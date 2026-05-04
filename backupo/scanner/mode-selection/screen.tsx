/**
 * Mode Selection Screen
 * Premium, polished interface with smart permissions
 */

'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from '@/lib/i18n-stub';
import { Header } from './header';
import { Title } from './title';
import { ModeCard } from './card';
import { FadeIn } from './animation';
import { MODES } from './config';
import { spacing } from './styles';
import type { ModePermissions } from './permissions';

interface ModeSelectionProps {
  permissions: ModePermissions;
  teacherId: string;
}

export function ModeSelection({ permissions, teacherId }: ModeSelectionProps) {
  const router = useRouter();
  const { language } = useTranslation();
  const isArabic = language === 'ar';

  const handleModeSelect = (path: string) => {
    router.push(path);
  };

  const handleBack = () => {
    router.back();
  };

  // Filter and enhance modes with permissions
  const availableModes = MODES.map((mode) => {
    const permission = permissions[mode.id as keyof ModePermissions];
    return {
      ...mode,
      disabled: !permission.available,
      disabledReason: permission.reason,
    };
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-app)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Header isArabic={isArabic} onBack={handleBack} />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing.lg,
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '480px',
          }}
        >
          <FadeIn>
            <Title isArabic={isArabic} />
          </FadeIn>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: spacing.md,
            }}
          >
            {availableModes.map((mode, index) => (
              <FadeIn key={mode.id} delay={100 + index * 50}>
                <ModeCard
                  mode={mode}
                  isArabic={isArabic}
                  onClick={() => handleModeSelect(mode.path)}
                  disabled={mode.disabled}
                  disabledReason={mode.disabledReason}
                />
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
