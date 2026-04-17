/**
 * Virtualized List Hook
 * Optimizes rendering of large lists using @tanstack/react-virtual
 */

import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

interface UseVirtualizedListOptions {
  itemCount: number;
  estimateSize: number;
  overscan?: number;
}

export function useVirtualizedList({
  itemCount,
  estimateSize,
  overscan = 5,
}: UseVirtualizedListOptions) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: itemCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan,
  });

  return {
    parentRef,
    virtualizer,
    virtualItems: virtualizer.getVirtualItems(),
    totalSize: virtualizer.getTotalSize(),
  };
}
