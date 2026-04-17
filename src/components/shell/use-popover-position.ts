import { useEffect, useState, RefObject } from 'react';

interface Position {
  top: number;
  left: number;
  right: number;
  placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
}

interface UsePopoverPositionProps {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLElement | null>;
  gap?: number;
  safeViewport?: number;
  preferredPlacement?: 'bottom' | 'top';
}

export function usePopoverPosition({
  open,
  anchorRef,
  panelRef,
  gap = 8,
  safeViewport = 16,
  preferredPlacement = 'bottom',
}: UsePopoverPositionProps): Position | null {
  const [position, setPosition] = useState<Position | null>(null);

  useEffect(() => {
    if (!open || !anchorRef.current || !panelRef.current) {
      return;
    }

    const calculatePosition = () => {
      const anchor = anchorRef.current!.getBoundingClientRect();
      const panel = panelRef.current!.getBoundingClientRect();
      const isRTL = document.documentElement.dir === 'rtl';

      let top = 0;
      let left = 0;
      let right = 0;
      let placement: Position['placement'] = 'bottom-end';

      // Vertical positioning (flip if needed)
      const spaceBelow = window.innerHeight - anchor.bottom - safeViewport;
      const spaceAbove = anchor.top - safeViewport;
      const useTop = preferredPlacement === 'top' || (preferredPlacement === 'bottom' && spaceBelow < panel.height && spaceAbove > spaceBelow);

      if (useTop) {
        top = anchor.top - panel.height - gap;
        placement = 'top-end';
      } else {
        top = anchor.bottom + gap;
        placement = 'bottom-end';
      }

      // Horizontal positioning (RTL-aware)
      // Default: align panel's end edge with anchor's end edge
      if (isRTL) {
        // RTL: align left edges
        left = anchor.left;
        
        // Check if it overflows on the left
        if (left < safeViewport) {
          left = safeViewport;
        }
        
        // Check if it overflows on the right
        if (left + panel.width > window.innerWidth - safeViewport) {
          left = window.innerWidth - panel.width - safeViewport;
        }
      } else {
        // LTR: align right edges
        right = window.innerWidth - anchor.right;
        
        // Check if it overflows on the right
        if (right < safeViewport) {
          right = safeViewport;
        }
        
        // Check if it overflows on the left
        const leftEdge = window.innerWidth - right - panel.width;
        if (leftEdge < safeViewport) {
          right = window.innerWidth - panel.width - safeViewport;
        }
      }

      // Clamp top to safe viewport
      if (top < safeViewport) {
        top = safeViewport;
      }
      if (top + panel.height > window.innerHeight - safeViewport) {
        top = window.innerHeight - panel.height - safeViewport;
      }

      setPosition({ top, left, right, placement });
    };

    calculatePosition();

    // Recalculate on resize or scroll
    window.addEventListener('resize', calculatePosition);
    window.addEventListener('scroll', calculatePosition, true);

    return () => {
      window.removeEventListener('resize', calculatePosition);
      window.removeEventListener('scroll', calculatePosition, true);
    };
  }, [open, anchorRef, panelRef, gap, safeViewport, preferredPlacement]);

  return position;
}
