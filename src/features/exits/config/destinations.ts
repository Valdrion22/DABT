/**
 * Exit Destinations Configuration
 * 
 * Structured, scalable destination system for student exits.
 * Organized by categories with support for sub-options and special behaviors.
 */

export interface DestinationOption {
  id: string;
  name_en: string;
  name_ar: string;
  icon: string;
  defaultDuration: number; // in minutes
  requiresSubSelection?: boolean;
  subOptions?: SubDestination[];
  requiresConfirmation?: boolean; // For "Going to Teacher" case
  confirmationTimeout?: number; // Minutes before flagging as unconfirmed
}

export interface SubDestination {
  id: string;
  name_en: string;
  name_ar: string;
}

export interface DestinationCategory {
  id: string;
  name_en: string;
  name_ar: string;
  icon: string;
  color: string; // Tailwind gradient classes
  destinations: DestinationOption[];
}

/**
 * Complete destination configuration
 * Easy to extend and modify
 */
export const DESTINATION_CATEGORIES: DestinationCategory[] = [
  {
    id: 'learning',
    name_en: 'Learning Areas',
    name_ar: 'المناطق التعليمية',
    icon: '📚',
    color: 'from-blue-500 to-indigo-600',
    destinations: [
      {
        id: 'classroom',
        name_en: 'Classroom',
        name_ar: 'الفصل الدراسي',
        icon: '🏫',
        defaultDuration: 45,
      },
      {
        id: 'laboratory',
        name_en: 'Laboratory',
        name_ar: 'المختبر',
        icon: '🔬',
        defaultDuration: 45,
        requiresSubSelection: true,
        subOptions: [
          { id: 'science', name_en: 'Science Lab', name_ar: 'مختبر العلوم' },
          { id: 'computer', name_en: 'Computer Lab', name_ar: 'مختبر الحاسوب' },
          { id: 'language', name_en: 'Language Lab', name_ar: 'مختبر اللغات' },
        ],
      },
      {
        id: 'learning_resource_center',
        name_en: 'Learning Resource Center',
        name_ar: 'مركز مصادر التعلم',
        icon: '📖',
        defaultDuration: 30,
      },
    ],
  },
  {
    id: 'activities',
    name_en: 'Activities & Creative Spaces',
    name_ar: 'الأنشطة والمساحات الإبداعية',
    icon: '🎨',
    color: 'from-purple-500 to-pink-600',
    destinations: [
      {
        id: 'science_lab_detailed',
        name_en: 'Science Lab',
        name_ar: 'مختبر العلوم',
        icon: '🧪',
        defaultDuration: 45,
        requiresSubSelection: true,
        subOptions: [
          { id: 'chemistry', name_en: 'Chemistry', name_ar: 'الكيمياء' },
          { id: 'physics', name_en: 'Physics', name_ar: 'الفيزياء' },
          { id: 'biology', name_en: 'Biology', name_ar: 'الأحياء' },
        ],
      },
      {
        id: 'art_room',
        name_en: 'Art Room',
        name_ar: 'غرفة الفنون',
        icon: '🎨',
        defaultDuration: 45,
      },
      {
        id: 'music_room',
        name_en: 'Music Room',
        name_ar: 'غرفة الموسيقى',
        icon: '🎵',
        defaultDuration: 45,
      },
      {
        id: 'theater',
        name_en: 'School Theater',
        name_ar: 'المسرح المدرسي',
        icon: '🎭',
        defaultDuration: 60,
      },
    ],
  },
  {
    id: 'sports',
    name_en: 'Sports Areas',
    name_ar: 'المناطق الرياضية',
    icon: '⚽',
    color: 'from-green-500 to-emerald-600',
    destinations: [
      {
        id: 'football_field',
        name_en: 'Football Field',
        name_ar: 'ملعب كرة القدم',
        icon: '⚽',
        defaultDuration: 45,
      },
      {
        id: 'basketball_court',
        name_en: 'Basketball Court',
        name_ar: 'ملعب كرة السلة',
        icon: '🏀',
        defaultDuration: 45,
      },
      {
        id: 'volleyball_court',
        name_en: 'Volleyball Court',
        name_ar: 'ملعب الكرة الطائرة',
        icon: '🏐',
        defaultDuration: 45,
      },
    ],
  },
  {
    id: 'services',
    name_en: 'Daily Services',
    name_ar: 'الخدمات اليومية',
    icon: '🏥',
    color: 'from-red-500 to-pink-600',
    destinations: [
      {
        id: 'cafeteria',
        name_en: 'Cafeteria',
        name_ar: 'الكافتيريا',
        icon: '🍽️',
        defaultDuration: 15,
      },
      {
        id: 'restroom',
        name_en: 'Restroom',
        name_ar: 'دورة المياه',
        icon: '🚻',
        defaultDuration: 5,
      },
      {
        id: 'clinic',
        name_en: 'School Clinic / Nurse Room',
        name_ar: 'العيادة المدرسية',
        icon: '🏥',
        defaultDuration: 15,
      },
    ],
  },
  {
    id: 'administrative',
    name_en: 'Administrative Areas',
    name_ar: 'المناطق الإدارية',
    icon: '🏢',
    color: 'from-gray-500 to-slate-600',
    destinations: [
      {
        id: 'principal_office',
        name_en: 'Principal Office',
        name_ar: 'مكتب المدير',
        icon: '👔',
        defaultDuration: 15,
      },
      {
        id: 'vice_principal_office',
        name_en: 'Vice Principal / Supervisor Office',
        name_ar: 'مكتب نائب المدير / المشرف',
        icon: '👨‍💼',
        defaultDuration: 15,
      },
      {
        id: 'teachers_room',
        name_en: 'Teachers Room',
        name_ar: 'غرفة المعلمين',
        icon: '👨‍🏫',
        defaultDuration: 10,
      },
      {
        id: 'student_affairs',
        name_en: 'Student Affairs Office',
        name_ar: 'مكتب شؤون الطلاب',
        icon: '📋',
        defaultDuration: 15,
      },
    ],
  },
  {
    id: 'special',
    name_en: 'Special Cases',
    name_ar: 'حالات خاصة',
    icon: '⭐',
    color: 'from-orange-500 to-amber-600',
    destinations: [
      {
        id: 'going_to_teacher',
        name_en: 'Going to a Teacher',
        name_ar: 'الذهاب إلى معلم',
        icon: '👨‍🏫',
        defaultDuration: 15,
        requiresConfirmation: true,
        confirmationTimeout: 5, // Flag if not confirmed within 5 minutes
      },
      {
        id: 'going_home',
        name_en: 'Going Home',
        name_ar: 'العودة للمنزل',
        icon: '🏠',
        defaultDuration: 0,
      },
      {
        id: 'other',
        name_en: 'Other',
        name_ar: 'أخرى',
        icon: '📍',
        defaultDuration: 10,
      },
    ],
  },
];

/**
 * Helper functions for working with destinations
 */

export function getAllDestinations(): DestinationOption[] {
  return DESTINATION_CATEGORIES.flatMap(category => category.destinations);
}

export function getDestinationById(id: string): DestinationOption | undefined {
  return getAllDestinations().find(dest => dest.id === id);
}

export function getCategoryById(id: string): DestinationCategory | undefined {
  return DESTINATION_CATEGORIES.find(cat => cat.id === id);
}

export function getDestinationsByCategory(categoryId: string): DestinationOption[] {
  const category = getCategoryById(categoryId);
  return category?.destinations || [];
}

export function getDestinationFullName(
  destinationId: string,
  subDestinationId?: string,
  language: 'en' | 'ar' = 'en'
): string {
  const destination = getDestinationById(destinationId);
  if (!destination) return '';
  
  const mainName = language === 'en' ? destination.name_en : destination.name_ar;

  if (subDestinationId && destination.subOptions) {
    const subOption = destination.subOptions.find(sub => sub.id === subDestinationId);
    if (subOption) {
      const subName = language === 'en' ? subOption.name_en : subOption.name_ar;
      return `${mainName} - ${subName}`;
    }
  }

  return mainName;
}

export function requiresConfirmation(destinationId: string): boolean {
  const destination = getDestinationById(destinationId);
  return destination?.requiresConfirmation || false;
}

export function getConfirmationTimeout(destinationId: string): number {
  const destination = getDestinationById(destinationId);
  return destination?.confirmationTimeout || 5;
}

/**
 * Type for storing destination selection
 */
export interface DestinationSelection {
  categoryId: string;
  destinationId: string;
  subDestinationId?: string;
  duration: number;
  requiresConfirmation: boolean;
  confirmationTimeout?: number;
}

/**
 * Create a destination selection object
 */
export function createDestinationSelection(
  destinationId: string,
  subDestinationId?: string,
  customDuration?: number
): DestinationSelection | null {
  const destination = getDestinationById(destinationId);
  if (!destination) return null;

  // Find the category
  const category = DESTINATION_CATEGORIES.find(cat =>
    cat.destinations.some(d => d.id === destinationId)
  );
  if (!category) return null;

  return {
    categoryId: category.id,
    destinationId: destination.id,
    subDestinationId,
    duration: customDuration ?? destination.defaultDuration,
    requiresConfirmation: destination.requiresConfirmation || false,
    confirmationTimeout: destination.confirmationTimeout,
  };
}
