/**
 * Mode Selection Types
 */

import type { LucideIcon } from 'lucide-react';

export interface ModeOption {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  icon: LucideIcon;
  gradient: string;
  path: string;
}
