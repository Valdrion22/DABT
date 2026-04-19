# 🎨 Wizard Rebuild V2 - Mobile-First with Brand Colors

## ✅ Completed

### Exit Wizard
- ✅ `src/features/exits/components/wizard/shared-layout.tsx` - Shared header/progress
- ✅ `src/features/exits/components/wizard/step-0-mode.tsx` - Mode selection
- ✅ `src/features/exits/components/wizard/step-1-student.tsx` - Student selection
- ✅ `src/features/exits/components/wizard/step-2-destination.tsx` - Destination
- ✅ `src/features/exits/components/wizard/step-3-details.tsx` - Duration/reason
- ✅ `src/features/exits/components/wizard/step-4-review.tsx` - Review & submit
- ✅ `src/features/exits/components/exit-wizard-flow.tsx` - Main orchestrator

### Behavior Wizard
- ✅ `src/features/behavior/components/wizard/shared-layout.tsx` - Shared header/progress
- ✅ `src/features/behavior/components/wizard/step-0-type.tsx` - Type selection

## 🎨 Design System Applied

### Brand Colors (from BRAND_COLORS.md)
- **Primary**: `#A855F7` (Duo Purple)
- **Orange**: `#FF9600` (Mango Orange) - for exits
- **Success**: `#58CC02` (Parrot Green) - for positive behavior
- **Danger**: `#FF4B4B` (Berry Red) - for negative behavior

### Chunky Shadow Style
```css
shadow-[0_4px_0_0_#E5E5E5]  /* Default */
hover:shadow-[0_6px_0_0_#E5E5E5]  /* Hover - lifts up */
active:shadow-[0_2px_0_0_#E5E5E5]  /* Active - presses down */
```

### Mobile-First Layout
- Max width: `max-w-md` (448px)
- Centered: `mx-auto`
- Padding: `px-4` (16px)
- Sticky header with progress bar
- Clean white background cards
- Proper touch targets (min 44px)

## 📱 Key Features

1. **Separate Step Files** - Each step is its own component
2. **Shared Layout** - Consistent header/progress across all steps
3. **Brand Colors** - Using official Dabt colors
4. **Chunky Shadows** - Duolingo-style tactile feedback
5. **Mobile-First** - Optimized for phone screens
6. **Smooth Animations** - Framer Motion transitions
7. **Touch-Optimized** - Large tap targets, proper spacing

## 🚧 Remaining Tasks

### Behavior Wizard Steps (Need to create)
1. `step-1-student.tsx` - Student selection (similar to exits)
2. `step-2-incident.tsx` - Incident type selection with emojis
3. `step-3-severity.tsx` - Severity level (for negative only)
4. `step-4-details.tsx` - Description and location
5. `step-5-review.tsx` - Review & submit
6. `behavior-wizard-flow.tsx` - Main orchestrator

### Success Pages (Need to update)
1. Update `/dashboard/exits/success` with new design
2. Update `/dashboard/behavior/success` with new design

## 📋 Implementation Pattern

Each step file follows this pattern:

```tsx
'use client';

import { motion } from 'framer-motion';

interface StepProps {
  // Props for data and callbacks
  onContinue: () => void;
}

export function StepName({ onContinue }: StepProps) {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Title</h2>
        <p className="text-gray-600">Subtitle</p>
      </div>

      {/* Content with chunky cards */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileTap={{ scale: 0.98 }}
        className="w-full bg-white rounded-2xl p-6 shadow-[0_4px_0_0_#E5E5E5] hover:shadow-[0_6px_0_0_#E5E5E5] hover:-translate-y-0.5 active:shadow-[0_2px_0_0_#E5E5E5] active:translate-y-0.5 transition-all"
      >
        {/* Card content */}
      </motion.button>

      {/* Continue button */}
      <button
        onClick={onContinue}
        className="w-full py-4 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-lg shadow-[0_4px_0_0_#EA580C] hover:shadow-[0_6px_0_0_#EA580C] hover:-translate-y-0.5 active:shadow-[0_2px_0_0_#EA580C] active:translate-y-0.5 transition-all"
      >
        Continue
      </button>
    </div>
  );
}
```

## 🎯 Next Steps

1. Complete remaining behavior wizard steps
2. Update success pages with new design
3. Test on mobile devices
4. Verify all Supabase integrations
5. Add loading states
6. Add error handling

## 📸 Design Reference

The design matches the provided screenshots:
- Clean white cards with chunky shadows
- Orange accent for exits
- Purple/Green/Red for behavior types
- Mobile-optimized layout
- Proper spacing and typography
- Touch-friendly buttons

