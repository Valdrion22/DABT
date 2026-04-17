/**
 * Internationalization utilities for Arabic/English support
 * Used throughout the scanner interface for number formatting and text display
 */

/**
 * Converts Western numerals (0-9) to Arabic-Indic numerals (٠-٩)
 * 
 * @param num - Number or string to convert
 * @returns String with Arabic-Indic numerals
 * 
 * @example
 * toArabicNumerals(123) // '١٢٣'
 * toArabicNumerals('42') // '٤٢'
 */
export function toArabicNumerals(num: number | string): string {
  const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num
    .toString()
    .split('')
    .map(digit => {
      const parsed = parseInt(digit);
      return isNaN(parsed) ? digit : arabicNumerals[parsed];
    })
    .join('');
}

/**
 * Formats a number according to the specified language
 * 
 * @param num - Number to format
 * @param lang - Language code ('ar' for Arabic, 'en' for English)
 * @returns Formatted number string
 * 
 * @example
 * formatNumber(42, 'ar') // '٤٢'
 * formatNumber(42, 'en') // '42'
 */
export function formatNumber(num: number, lang: 'ar' | 'en'): string {
  return lang === 'ar' ? toArabicNumerals(num) : num.toString();
}

/**
 * Formats time in HH:MM format according to language
 * 
 * @param date - Date object to format
 * @param lang - Language code
 * @returns Formatted time string
 * 
 * @example
 * formatTime(new Date('2024-03-27T14:30:00'), 'ar') // '١٤:٣٠'
 * formatTime(new Date('2024-03-27T14:30:00'), 'en') // '14:30'
 */
export function formatTime(date: Date, lang: 'ar' | 'en'): string {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const timeString = `${hours}:${minutes}`;
  
  return lang === 'ar' ? toArabicNumerals(timeString) : timeString;
}

/**
 * Formats elapsed time in minutes with appropriate label
 * 
 * @param milliseconds - Elapsed time in milliseconds
 * @param lang - Language code
 * @returns Formatted elapsed time string
 * 
 * @example
 * formatElapsedTime(480000, 'ar') // '٨ دقيقة'
 * formatElapsedTime(480000, 'en') // '8 min'
 */
export function formatElapsedTime(milliseconds: number, lang: 'ar' | 'en'): string {
  const minutes = Math.floor(milliseconds / 60000);
  const formattedMinutes = formatNumber(minutes, lang);
  const label = lang === 'ar' ? 'دقيقة' : 'min';
  
  return `${formattedMinutes} ${label}`;
}
