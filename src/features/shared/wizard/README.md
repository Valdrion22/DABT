# ✨ Next-Gen Wizard System V2

The most beautiful, delightful, and polished wizard system ever created — inspired by Apple's attention to detail, Google's Material You dynamics, Samsung's One UI ergonomics, Notion's elegance, and Duolingo's playful micro-interactions.

## 🎨 Design Philosophy

This wizard system embodies the "wow factor" through:

- **Apple-level Polish**: Glass morphism, precise spacing, smooth spring animations
- **Material You Dynamics**: Adaptive colors, responsive surfaces, intelligent motion
- **Samsung One UI**: Ergonomic touch targets (44px minimum), thumb-friendly layouts
- **Notion Elegance**: Clean typography, subtle gradients, thoughtful hierarchy
- **Duolingo Delight**: Celebration particles, confetti, playful micro-interactions

## 🏗️ Architecture

### Core Components

#### 1. WizardHeaderV2
**Location**: `src/features/shared/wizard/components/wizard-header-v2.tsx`

The floating header with progress tracking and ambient effects.

**Features**:
- Glass morphism with backdrop blur (12-20px adaptive)
- Scroll-responsive opacity and scale
- Animated progress bar with shimmer effect
- Step counter with spring animations
- Optional points badge
- Celebration particles on step completion
- 44px minimum touch targets

**Props**:
```typescript
interface WizardHeaderV2Props {
  title: string;
  subtitle?: string;
  currentStep: number;
  totalSteps: number;
  onBack: () => void;
  accentColor?: 'orange' | 'purple' | 'green' | 'red' | 'blue';
  showPoints?: boolean;
  points?: number;
  mode?: 'minimal' | 'rich'; // Rich mode adds particles
}
```

**Usage**:
```tsx
<WizardHeaderV2
  title="Record Behavior"
  subtitle="Choose behavior type"
  currentStep={0}
  totalSteps={6}
  onBack={() => router.back()}
  accentColor="purple"
  showPoints
  points={25}
  mode="rich"
/>
```

#### 2. WizardFooterV2
**Location**: `src/features/shared/wizard/components/wizard-footer-v2.tsx`

The fixed bottom navigation with stunning button interactions.

**Features**:
- Glass morphism footer
- Gradient button with shimmer effect
- Ripple effect on click (Material Design inspired)
- Pulsing count badge
- Loading state with spinner
- Helper text with smooth transitions
- Glow effect on hover
- Haptic feedback support

**Props**:
```typescript
interface WizardFooterV2Props {
  onBack?: () => void;
  onContinue: () => void;
  canProceed: boolean;
  continueText?: string;
  backText?: string;
  accentColor?: 'orange' | 'purple' | 'green' | 'red' | 'blue';
  showCount?: boolean;
  count?: number;
  isLastStep?: boolean;
  isLoading?: boolean;
  helperText?: string;
}
```

**Usage**:
```tsx
<WizardFooterV2
  onBack={handleBack}
  onContinue={handleContinue}
  canProceed={selectedItems.length > 0}
  continueText="Continue"
  accentColor="purple"
  showCount
  count={selectedItems.length}
  isLoading={isSubmitting}
/>
```

#### 3. WizardModeCardV2
**Location**: `src/features/shared/wizard/components/wizard-mode-card-v2.tsx`

Interactive mode selection cards with 3D tilt and parallax effects.

**Features**:
- 3D tilt effect (8° rotation on mouse move)
- Parallax icon movement
- Animated gradient orbs
- Celebration particles on click
- Shimmer effect on hover
- Rotating ring animation
- Pulsing example dots
- Haptic feedback on click
- Outer glow with breathing animation

**Props**:
```typescript
interface WizardModeCardV2Props {
  icon: LucideIcon;
  title: string;
  description: string;
  examples: string[];
  gradient: {
    from: string;
    via: string;
    to: string;
  };
  badge?: string;
  onClick: () => void;
  delay?: number;
  recommended?: boolean;
}
```

**Usage**:
```tsx
<WizardModeCardV2
  icon={Star}
  title="Positive Behavior"
  description="Recognize and reward excellent student behavior"
  examples={[
    'Excellent participation',
    'Helped a classmate',
    'Perfect homework',
  ]}
  gradient={{
    from: '#10B981',
    via: '#059669',
    to: '#047857',
  }}
  badge="⭐ Popular"
  recommended={true}
  onClick={() => handleSelect('positive')}
  delay={0}
/>
```

#### 4. WizardSuccessV2
**Location**: `src/features/shared/wizard/components/wizard-success-v2.tsx`

Epic celebration screen with confetti and achievement display.

**Features**:
- Canvas confetti with custom colors
- Burst ring animations
- Rotating sparkles around success icon
- Stats cards with spring animations
- Ambient background gradients
- Three celebration levels: minimal, standard, epic
- Shimmer effect on buttons
- Pulsing glow on success icon

**Props**:
```typescript
interface WizardSuccessV2Props {
  title: string;
  subtitle?: string;
  message?: string;
  points?: number;
  streak?: number;
  accentColor?: 'orange' | 'purple' | 'green' | 'red' | 'blue';
  onPrimaryAction: () => void;
  onSecondaryAction?: () => void;
  primaryActionText?: string;
  secondaryActionText?: string;
  showConfetti?: boolean;
  celebrationLevel?: 'minimal' | 'standard' | 'epic';
}
```

**Usage**:
```tsx
<WizardSuccessV2
  title="Behavior Recorded!"
  subtitle="Successfully logged student behavior"
  message="Parents have been notified"
  points={25}
  streak={5}
  accentColor="green"
  onPrimaryAction={() => router.push('/dashboard/behavior/new')}
  onSecondaryAction={() => router.push('/dashboard/behavior')}
  primaryActionText="Record Another"
  secondaryActionText="Back to Dashboard"
  celebrationLevel="epic"
/>
```

## 🎯 Design Tokens

### Accent Color Themes

Each theme includes gradient, glow, light background, and confetti colors:

```typescript
const accentThemes = {
  orange: {
    gradient: 'linear-gradient(135deg, #FF9500 0%, #FF6B00 50%, #FF3B00 100%)',
    glow: 'rgba(255, 149, 0, 0.4)',
    light: 'rgba(255, 149, 0, 0.12)',
    solid: '#FF9500',
    confettiColors: ['#FF9500', '#FF6B00', '#FFB84D', '#FFA500'],
  },
  purple: { /* ... */ },
  green: { /* ... */ },
  red: { /* ... */ },
  blue: { /* ... */ },
};
```

### Spacing & Layout

Following the UI Geometry rules:

- **Safe viewport margin**: 16px desktop, 12px mobile
- **Touch targets**: 44px minimum (36px dense on desktop)
- **Gap between targets**: 8px minimum
- **Border radius**: 2rem (32px) for cards, 1.125rem (18px) for buttons
- **4-point grid**: All spacing in multiples of 4px

### Animation Timings

- **Spring config**: `{ stiffness: 300-400, damping: 20-30 }`
- **Enter animations**: 180-300ms
- **Exit animations**: 140-220ms
- **Hover transitions**: 300-400ms
- **Micro-interactions**: 600-1200ms

## 🚀 Usage Examples

### Complete Wizard Flow

```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { WizardHeaderV2 } from '@/features/shared/wizard/components/wizard-header-v2';
import { WizardFooterV2 } from '@/features/shared/wizard/components/wizard-footer-v2';
import { WizardModeCardV2 } from '@/features/shared/wizard/components/wizard-mode-card-v2';
import { WizardSuccessV2 } from '@/features/shared/wizard/components/wizard-success-v2';

export default function MyWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [selectedMode, setSelectedMode] = useState(null);

  if (step === 2) {
    return (
      <WizardSuccessV2
        title="Success!"
        points={25}
        accentColor="green"
        onPrimaryAction={() => setStep(0)}
        celebrationLevel="epic"
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <WizardHeaderV2
        title="My Wizard"
        currentStep={step}
        totalSteps={3}
        onBack={() => step > 0 ? setStep(step - 1) : router.back()}
        accentColor="purple"
      />

      <main className="pt-32 pb-32 px-4">
        <div className="mx-auto max-w-5xl">
          {step === 0 && (
            <div className="grid md:grid-cols-2 gap-6">
              <WizardModeCardV2
                icon={Star}
                title="Option A"
                description="First option"
                examples={['Example 1', 'Example 2']}
                gradient={{ from: '#10B981', via: '#059669', to: '#047857' }}
                onClick={() => { setSelectedMode('a'); setStep(1); }}
              />
              {/* More cards... */}
            </div>
          )}
        </div>
      </main>

      <WizardFooterV2
        onBack={() => setStep(step - 1)}
        onContinue={() => setStep(step + 1)}
        canProceed={selectedMode !== null}
        accentColor="purple"
      />
    </div>
  );
}
```

## 🎭 Animation Patterns

### Spring Physics

All animations use spring physics for natural, organic motion:

```typescript
const springConfig = { stiffness: 300, damping: 20 };
const spring = useSpring(value, springConfig);
```

### Staggered Entrance

Cards and list items animate in with staggered delays:

```tsx
{items.map((item, index) => (
  <motion.div
    key={item.id}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{
      delay: index * 0.05,
      type: 'spring',
      stiffness: 300,
      damping: 25,
    }}
  >
    {item.content}
  </motion.div>
))}
```

### Hover Interactions

Subtle scale and glow on hover:

```tsx
<motion.button
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
>
  Click me
</motion.button>
```

## 📱 Responsive Behavior

### Mobile Optimizations

- Touch targets always 44px minimum
- Reduced motion on `prefers-reduced-motion`
- Simplified animations on low-end devices
- Single column layouts below 768px
- Increased padding for thumb zones

### Dark Mode

All components support dark mode with:
- Inverted glass morphism
- Adjusted opacity values
- Maintained contrast ratios
- Consistent glow effects

## ♿ Accessibility

### Keyboard Navigation

- Tab cycles through interactive elements
- Enter/Space activates buttons
- Escape closes overlays
- Arrow keys for list navigation

### Screen Readers

- Semantic HTML structure
- ARIA labels on icon buttons
- Live regions for dynamic content
- Focus management on step changes

### Motion

- Respects `prefers-reduced-motion`
- Disables parallax and 3D effects
- Reduces animation duration
- Removes shimmer effects

## 🎨 Customization

### Custom Accent Colors

Add new accent themes:

```typescript
const customTheme = {
  gradient: 'linear-gradient(135deg, #FF00FF 0%, #00FFFF 100%)',
  glow: 'rgba(255, 0, 255, 0.4)',
  light: 'rgba(255, 0, 255, 0.12)',
  solid: '#FF00FF',
  confettiColors: ['#FF00FF', '#00FFFF', '#FF69B4'],
};
```

### Custom Icons

Use any Lucide icon:

```tsx
import { Rocket, Heart, Zap } from 'lucide-react';

<WizardModeCardV2
  icon={Rocket}
  // ... other props
/>
```

## 🔧 Technical Details

### Dependencies

- `framer-motion`: ^11.x - Animations and gestures
- `lucide-react`: ^0.x - Icon library
- `canvas-confetti`: ^1.x - Confetti effects
- `next`: ^14.x - React framework
- `tailwindcss`: ^3.x - Styling

### Performance

- GPU-accelerated transforms
- Will-change hints for animations
- Lazy loading for heavy components
- Memoized calculations
- Debounced scroll handlers

### Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS 14+, Android 10+)

## 🎯 Best Practices

1. **Always use accent colors** - Maintains visual consistency
2. **Respect touch targets** - 44px minimum for mobile
3. **Provide feedback** - Loading states, success messages
4. **Stagger animations** - Avoid overwhelming users
5. **Test on devices** - Verify performance on mobile
6. **Support dark mode** - Test both themes
7. **Add helper text** - Guide users through steps
8. **Celebrate success** - Use confetti for completions

## 📚 Examples

See the behavior wizard for a complete implementation:
- `src/app/dashboard/behavior/new/page.tsx`

## 🚀 Future Enhancements

- [ ] Gesture-based navigation (swipe to go back)
- [ ] Voice input support
- [ ] Offline mode with draft saving
- [ ] Analytics integration
- [ ] A/B testing framework
- [ ] Custom animation presets
- [ ] Wizard templates
- [ ] Step validation hooks
- [ ] Progress persistence
- [ ] Multi-language support

---

**Built with ❤️ for the most delightful user experience possible.**
