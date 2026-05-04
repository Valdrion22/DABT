/**
 * Scanner Sound Effects
 * 
 * Uses Web Audio API to generate beep sounds for scan events
 */

let audioContext: AudioContext | null = null;

/**
 * Initialize audio context (lazy)
 */
function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
}

/**
 * Play a beep sound
 * 
 * @param frequency - Frequency in Hz (default: 880Hz - A5 note)
 * @param duration - Duration in milliseconds (default: 80ms)
 * @param volume - Volume 0-1 (default: 0.3)
 */
export function playBeep(
  frequency: number = 880,
  duration: number = 80,
  volume: number = 0.3
): void {
  try {
    const ctx = getAudioContext();
    
    // Create oscillator (tone generator)
    const oscillator = ctx.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    
    // Create gain node (volume control)
    const gainNode = ctx.createGain();
    gainNode.gain.value = volume;
    
    // Connect nodes: oscillator → gain → output
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    // Start and stop
    const now = ctx.currentTime;
    oscillator.start(now);
    oscillator.stop(now + duration / 1000);
    
  } catch (error) {
    console.warn('Audio playback failed:', error);
  }
}

/**
 * Play error buzz sound
 */
export function playErrorBuzz(): void {
  playBeep(200, 150, 0.2); // Low frequency, longer duration
}

/**
 * Play success beep
 */
export function playSuccessBeep(): void {
  playBeep(880, 80, 0.3); // A5 note, short
}

/**
 * Play warning beep
 */
export function playWarningBeep(): void {
  playBeep(440, 100, 0.25); // A4 note, medium
}

/**
 * Play mode change sound (two-tone)
 */
export function playModeChangeSound(): void {
  playBeep(660, 60, 0.2); // E5
  setTimeout(() => playBeep(880, 60, 0.2), 70); // A5
}

/**
 * Sound effects object
 */
export const sounds = {
  success: playSuccessBeep,
  error: playErrorBuzz,
  warning: playWarningBeep,
  modeChange: playModeChangeSound,
  beep: playBeep,
} as const;

/**
 * Check if sound is enabled (from URL params or settings)
 */
export function isSoundEnabled(): boolean {
  // Check URL param
  const params = new URLSearchParams(window.location.search);
  const soundParam = params.get('sound');
  
  if (soundParam !== null) {
    return soundParam === 'true';
  }
  
  // Check localStorage
  const stored = localStorage.getItem('scanner-sound-enabled');
  if (stored !== null) {
    return stored === 'true';
  }
  
  // Default: enabled
  return true;
}

/**
 * Set sound preference
 */
export function setSoundEnabled(enabled: boolean): void {
  localStorage.setItem('scanner-sound-enabled', String(enabled));
}
