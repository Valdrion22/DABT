/**
 * Name Formatting Utilities
 * Simplifies names to first + last only
 */

export interface NameParts {
  firstName: string;
  lastName: string;
  initials: string;
}

/**
 * Extract first and last name from full name
 * Handles both Arabic and English names
 */
export function getNameParts(fullName: string): NameParts {
  if (!fullName || fullName.trim() === '') {
    return {
      firstName: '?',
      lastName: '?',
      initials: '??',
    };
  }

  const parts = fullName.trim().split(/\s+/);
  
  if (parts.length === 0) {
    return {
      firstName: '?',
      lastName: '?',
      initials: '??',
    };
  }
  
  if (parts.length === 1) {
    return {
      firstName: parts[0],
      lastName: '',
      initials: parts[0][0] || '?',
    };
  }

  const firstName = parts[0];
  const lastName = parts[parts.length - 1];
  const initials = `${firstName[0] || '?'}${lastName[0] || '?'}`;

  return {
    firstName,
    lastName,
    initials,
  };
}

/**
 * Get short name (first + last only)
 */
export function getShortName(fullName: string): string {
  const { firstName, lastName } = getNameParts(fullName);
  return lastName ? `${firstName} ${lastName}` : firstName;
}

/**
 * Get initials from name
 */
export function getInitials(fullName: string): string {
  return getNameParts(fullName).initials;
}

/**
 * Format name for display based on language
 */
export function formatName(
  fullNameAr: string,
  fullNameEn: string | undefined,
  language: 'ar' | 'en'
): string {
  if (language === 'ar') {
    return getShortName(fullNameAr);
  }
  return getShortName(fullNameEn || fullNameAr);
}
