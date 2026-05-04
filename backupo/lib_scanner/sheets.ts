/**
 * Sheet Container Utilities
 * Reusable sheet wrapper with drag and dismiss
 */

export interface SheetState {
  isOpen: boolean;
  height: 'peek' | 'half' | 'full';
}

export function getSheetHeightPercent(height: 'peek' | 'half' | 'full'): number {
  switch (height) {
    case 'peek':
      return 20;
    case 'half':
      return 50;
    case 'full':
      return 90;
  }
}

export function getSheetHeightPixels(
  height: 'peek' | 'half' | 'full',
  windowHeight: number
): number {
  return (getSheetHeightPercent(height) / 100) * windowHeight;
}
