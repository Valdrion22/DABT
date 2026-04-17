import type { LucideIcon } from 'lucide-react';

export interface Student {
  id: number;
  name: string;
  nameAr: string;
  grade: string;
  section: string;
}

export interface Violation {
  id: string;
  label: string;
  labelAr: string;
  icon: LucideIcon;
  iconColor: string;
  category: 'classroom' | 'general' | 'serious';
}

export interface SeverityLevel {
  level: 1 | 2 | 3;
  label: string;
  labelAr: string;
  description: string;
  descriptionAr: string;
  guideText: string;
  guideTextAr: string;
  color: string;
  bgColor: string;
  badge: string;
  icon: LucideIcon;
  iconBg: string;
}
