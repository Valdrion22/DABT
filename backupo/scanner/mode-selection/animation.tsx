/**
 * Fade-in Animation Wrapper
 * Subtle entrance animation
 */

'use client';

import { useEffect, useState } from 'react';
import { transitions } from './styles';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
}

export function FadeIn({ children, delay = 0 }: FadeInProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(8px)',
        transition: `opacity ${transitions.slow}, transform ${transitions.slow}`,
      }}
    >
      {children}
    </div>
  );
}
