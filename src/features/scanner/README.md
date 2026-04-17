# Scanner Feature

Production-grade QR scanner for attendance, behavior, exit permits, and general scanning.

## File Structure

### Entry Point
- `page.tsx` - Main scanner page, composes all components

### Configuration
- `lib/mode-config.ts` - Mode definitions (attendance, behavior, exit, general)
- `lib/session-storage.ts` - Session persistence safety net
- `lib/announce.ts` - Accessible live region announcements
- `tokens.css` - Design tokens (colors, spacing, motion)

### Hooks
- `hooks/useCamera.ts` - Camera access and lifecycle
- `hooks/useScanner.ts` - QR scanning with Web Worker integration
- `hooks/useLowLight.ts` - Low-light detection from video stream
- `hooks/useTorch.ts` - Flashlight control
- `hooks/useHaptics.ts` - Haptic feedback utilities
- `hooks/useScanMetrics.ts` - Performance metrics tracking
- `hooks/useStudentRoster.ts` - Student roster and attendance state

### Components - Viewport
- `components/Viewport.tsx` - Camera viewport container
- `components/CornerMarkers.tsx` - QR detection corner brackets
- `components/CountHud.tsx` - Scan count with rolling digits
- `components/LowLightChip.tsx` - Low-light indicator
- `components/TorchButton.tsx` - Flashlight toggle
- `components/MetricsHud.tsx` - Performance metrics (dev mode)

### Components - UI
- `components/Header.tsx` - Page header with mode indicator
- `components/Instructions.tsx` - Mode-aware instruction text
- `components/Dock.tsx` - Bottom floating dock container
- `components/ModeToggle.tsx` - Single/Multi segmented control
- `components/ListButton.tsx` - Student list button with stats
- `components/DoneButton.tsx` - Save and exit button

### Components - Overlays
- `components/SavingOverlay.tsx` - Saving state overlay
- `components/SuccessToast.tsx` - Success notification
- `components/ErrorToast.tsx` - Error notification with retry
- `components/ConfirmExitSheet.tsx` - Exit confirmation dialog

### States
- `states/Requesting.tsx` - Camera permission requesting
- `states/TapToStart.tsx` - iOS Safari autoplay block
- `states/PermissionDenied.tsx` - Camera access denied
- `states/HttpsRequired.tsx` - HTTPS requirement notice
- `states/NotSupported.tsx` - Browser not supported

### Sheets
- `sheets/StudentListSheet.tsx` - Student list bottom sheet
- `sheets/StudentRow.tsx` - Individual student row
- `sheets/SearchField.tsx` - Student search input

## Usage

```tsx
import ScannerPage from '@/features/scanner/page';

// In your route
<ScannerPage />
```

Mode is controlled via URL query parameter:
- `/scanner?mode=attendance` - Multi-scan attendance
- `/scanner?mode=behavior` - Single-scan behavior
- `/scanner?mode=exit` - Single-scan exit permit
- `/scanner?mode=general` - Single-scan general

## Design Principles

1. **No file over 200 lines** - Split aggressively by responsibility
2. **Plain descriptive names** - No advanced-, enhanced-, smart- prefixes
3. **Factual comments** - What and why, not marketing
4. **Tokens only** - No magic numbers or inline styles
5. **Accessibility first** - ARIA, focus management, keyboard shortcuts
6. **RTL support** - Logical properties, mirrored icons
7. **Performance** - Web Workers, 60fps, <120kb bundle
8. **Motion respect** - Degrades gracefully with prefers-reduced-motion

## Dependencies

- React + TypeScript
- Framer Motion (springs, layout animations)
- Lucide icons
- Tailwind CSS
- Next.js (routing)

## Dev Mode

Add `?debug=1` to URL to enable performance metrics HUD.
