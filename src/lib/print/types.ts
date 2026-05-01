/**
 * CR100 Card Printing System Types
 * Premium institutional ID card printing with manual slot selection
 */

export type CardsPerPage = 6 | 8;
export type FeedDirection = 'top_to_bottom' | 'bottom_to_top';
export type FaceOrientation = 'face_up' | 'face_down';
export type RotationDegrees = 0 | 180;
export type PrintLanguage = 'ar' | 'en';

export interface PrinterProfile {
  id: string;
  school_id: string;
  user_id: string | null;
  device_id: string | null;
  profile_name: string;
  cards_per_page_default: CardsPerPage;
  feed_direction: FeedDirection;
  face_orientation: FaceOrientation;
  rotation_degrees: RotationDegrees;
  margin_offset_x: number;
  margin_offset_y: number;
  is_default: boolean;
  last_used_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SlotSelection {
  slotNumber: number;
  isSelected: boolean;
  studentId?: number;
}

// IMPORTANT: No paper state persistence
// User manually selects empty slots every print session
// System does NOT remember which slots were used on physical paper

export interface PrintSettings {
  language: PrintLanguage;
  cardsPerPage: CardsPerPage;
  selectedSlots: number[];
  feedDirection: FeedDirection;
  faceOrientation: FaceOrientation;
  rotationDegrees: RotationDegrees;
  printerProfileId?: string;
}

export interface PrintJob {
  students: CR100CardData[];
  settings: PrintSettings;
  totalPages: number;
  cardsPerPage: number;
}

export interface CR100CardData {
  id: number;
  full_name_ar: string;
  full_name_en: string;
  grade: string;
  section: string;
  student_id_number?: string;
  card_token: string;
  school_name_ar: string;
  school_name_en: string;
  school_logo_url?: string;
  academic_year?: string;
}

export interface PrintLogEntry {
  id: string;
  school_id: string;
  student_id: number;
  printed_by: string;
  printed_at: string;
  print_type: 'single' | 'selected' | 'class' | 'bulk';
  language: PrintLanguage;
  card_version: number;
  cards_per_page?: CardsPerPage;
  slots_used?: number[];
  printer_profile_id?: string;
  feed_direction?: FeedDirection;
  face_orientation?: FaceOrientation;
  rotation_degrees?: RotationDegrees;
  is_test_sheet: boolean;
  print_confirmed: boolean;
  confirmed_at?: string;
  metadata?: Record<string, any>;
}

export interface A4Layout {
  cardsPerPage: CardsPerPage;
  rows: number;
  cols: number;
  cardGap: string;
  totalSlots: number;
}

export const A4_LAYOUTS: Record<CardsPerPage, A4Layout> = {
  6: {
    cardsPerPage: 6,
    rows: 3,
    cols: 2,
    cardGap: '12mm',
    totalSlots: 6,
  },
  8: {
    cardsPerPage: 8,
    rows: 4,
    cols: 2,
    cardGap: '8mm',
    totalSlots: 8,
  },
};
