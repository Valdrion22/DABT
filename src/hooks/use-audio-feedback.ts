import { useCallback } from 'react';

export function useAudioFeedback() {
  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine') => {
    if (typeof window === 'undefined') return;
    
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = type;

      // Envelope
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.warn('Audio feedback not available:', error);
    }
  }, []);

  const playSuccessBeep = useCallback(() => {
    playTone(880, 0.1);
  }, [playTone]);

  const playDuplicateBeep = useCallback(() => {
    playTone(440, 0.2);
    setTimeout(() => playTone(220, 0.2), 200);
  }, [playTone]);

  const playWarningBeep = useCallback(() => {
    for (let i = 0; i < 3; i++) {
      setTimeout(() => playTone(220, 0.3), i * 400);
    }
  }, [playTone]);

  return {
    playSuccessBeep,
    playDuplicateBeep,
    playWarningBeep,
  };
}
