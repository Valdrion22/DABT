/**
 * Scanner Animation Sequences & Timings
 * 
 * Orchestrates all scanner animations including:
 * - Scan success sequence (150ms total)
 * - Scan error sequence
 * - Floating student chips
 * - Sheet transitions
 */

export interface Point {
  x: number;
  y: number;
}

export interface AnimationSequence {
  duration: number;
  delay: number;
  easing: string;
}

// Animation timing constants
export const ANIMATION_TIMINGS = {
  SCAN_SUCCESS_TOTAL: 150,
  BRACKET_SNAP: 0,
  BEAM_SWEEP: 30,
  BRACKET_FLASH: 30,
  HAPTIC_TRIGGER: 20,
  BEEP_TRIGGER: 10,
  CHIP_FLOAT: 10,
  SHEET_OPEN: 20,
  
  ERROR_FLASH_DURATION: 200,
  ERROR_CAPSULE_DURATION: 2500,
  ALREADY_SCANNED_DURATION: 1500,
  
  SHEET_SPRING: {
    type: 'spring',
    stiffness: 300,
    damping: 30,
  },
  
  CHIP_FLOAT_DURATION: 2000,
} as const;

// Easing functions
export const EASINGS = {
  easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
  easeInOut: 'cubic-bezier(0.45, 0, 0.55, 1)',
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

/**
 * Delay utility
 */
export const delay = (ms: number): Promise<void> => 
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * Scan Success Animation Sequence
 * Timeline: 0ms → 150ms
 */
export async function playScanSuccessSequence(
  qrPosition: Point[],
  studentName: string,
  isSweepMode: boolean,
  callbacks: {
    onBracketSnap?: (position: Point[]) => void;
    onBeamSweep?: (position: Point[]) => void;
    onBracketFlash?: (color: 'green') => void;
    onHaptic?: () => void;
    onBeep?: () => void;
    onFloatChip?: (name: string, position: Point) => void;
    onSheetOpen?: () => void;
  }
): Promise<void> {
  // t=0ms: Snap brackets to QR position
  callbacks.onBracketSnap?.(qrPosition);
  
  // t=30ms: Beam sweep
  await delay(ANIMATION_TIMINGS.BEAM_SWEEP);
  callbacks.onBeamSweep?.(qrPosition);
  
  // t=60ms: Bracket flash green
  await delay(ANIMATION_TIMINGS.BRACKET_FLASH);
  callbacks.onBracketFlash?.('green');
  
  // t=80ms: Haptic feedback
  await delay(ANIMATION_TIMINGS.HAPTIC_TRIGGER);
  callbacks.onHaptic?.();
  
  // t=90ms: Beep sound
  await delay(ANIMATION_TIMINGS.BEEP_TRIGGER);
  callbacks.onBeep?.();
  
  // t=100ms: Float chip (sweep mode only)
  if (isSweepMode) {
    await delay(ANIMATION_TIMINGS.CHIP_FLOAT);
    const centerPoint = calculateCenter(qrPosition);
    callbacks.onFloatChip?.(studentName, centerPoint);
  }
  
  // t=120ms: Open bottom sheet
  await delay(ANIMATION_TIMINGS.SHEET_OPEN);
  callbacks.onSheetOpen?.();
}

/**
 * Scan Error Animation Sequence
 */
export async function playScanErrorSequence(
  callbacks: {
    onBracketFlash?: (color: 'red') => void;
    onHaptic?: () => void;
    onShowError?: (message: string) => void;
  },
  errorMessage: string
): Promise<void> {
  // t=0ms: First red flash
  callbacks.onBracketFlash?.('red');
  callbacks.onHaptic?.();
  
  // t=100ms: Second red flash
  await delay(100);
  callbacks.onBracketFlash?.('red');
  
  // Show error capsule
  callbacks.onShowError?.(errorMessage);
  
  // Auto-dismiss after 2.5s
  await delay(ANIMATION_TIMINGS.ERROR_CAPSULE_DURATION);
}

/**
 * Already Scanned Animation Sequence
 */
export async function playAlreadyScannedSequence(
  scanTime: Date,
  callbacks: {
    onShowWarning?: (message: string) => void;
  }
): Promise<void> {
  const timeStr = scanTime.toLocaleTimeString('ar-SA', {
    hour: '2-digit',
    minute: '2-digit',
  });
  
  const message = `✓ تم تسجيله — ${timeStr}`;
  callbacks.onShowWarning?.(message);
  
  // Auto-dismiss after 1.5s
  await delay(ANIMATION_TIMINGS.ALREADY_SCANNED_DURATION);
}

/**
 * Calculate center point from QR corners
 */
function calculateCenter(corners: Point[]): Point {
  if (corners.length === 0) {
    return { x: 0, y: 0 };
  }
  
  const sum = corners.reduce(
    (acc, point) => ({
      x: acc.x + point.x,
      y: acc.y + point.y,
    }),
    { x: 0, y: 0 }
  );
  
  return {
    x: sum.x / corners.length,
    y: sum.y / corners.length,
  };
}

/**
 * Framer Motion variants for common animations
 */
export const motionVariants = {
  // Sheet animations
  sheet: {
    hidden: { y: '100%', opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: ANIMATION_TIMINGS.SHEET_SPRING,
    },
    exit: { 
      y: '100%', 
      opacity: 0,
      transition: { duration: 0.2 },
    },
  },
  
  // Floating chip animations
  floatingChip: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { 
      opacity: [0, 1, 1, 0] as number[],
      y: -100,
      scale: [0.8, 1, 1, 0.9] as number[],
      transition: {
        duration: ANIMATION_TIMINGS.CHIP_FLOAT_DURATION / 1000,
        ease: 'easeOut',
      },
    },
  },
  
  // Button press animations
  buttonPress: {
    tap: { scale: 0.96 },
  },
  
  // Capsule animations
  capsule: {
    initial: { opacity: 0, y: -20, scale: 0.9 },
    animate: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 400,
        damping: 25,
      },
    },
    exit: { 
      opacity: 0, 
      y: -10,
      transition: { duration: 0.2 },
    },
  },
  
  // Progress counter pulse
  counterPulse: {
    animate: {
      scale: [1, 1.1, 1] as number[],
      transition: {
        duration: 0.3,
        ease: 'easeInOut',
      },
    },
  },
} as const;

/**
 * CSS animation keyframes (for performance-critical animations)
 */
export const cssAnimations = {
  scanLine: `
    @keyframes scanLine {
      0% { transform: translateY(0); opacity: 0; }
      10% { opacity: 1; }
      90% { opacity: 1; }
      100% { transform: translateY(100%); opacity: 0; }
    }
  `,
  
  bracketPulse: `
    @keyframes bracketPulse {
      0% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.1); opacity: 0.8; }
      100% { transform: scale(1); opacity: 1; }
    }
  `,
  
  beamSweep: `
    @keyframes beamSweep {
      0% { transform: scaleX(0); opacity: 0; }
      50% { opacity: 1; }
      100% { transform: scaleX(1); opacity: 0; }
    }
  `,
  
  ripple: `
    @keyframes ripple {
      0% { transform: scale(0); opacity: 0.5; }
      100% { transform: scale(4); opacity: 0; }
    }
  `,
} as const;
