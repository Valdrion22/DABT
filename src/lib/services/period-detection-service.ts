/**
 * Period Detection Service
 * 
 * Automatically detects current period and adjusts system behavior
 * based on schedule templates
 * 
 * Features:
 * - Current period detection
 * - Next period prediction
 * - Dynamic timeout calculation
 * - Break detection
 * - Schedule-aware rules
 */

// ─── TYPES ────────────────────────────────────────────────────────────────

export interface CurrentPeriod {
  periodNumber: number;
  periodName: string;
  startTime: string;
  endTime: string;
  timeRemaining: number; // minutes
  type: 'class' | 'break' | 'main_break';
  duration: number; // minutes
}

export interface ScheduleTemplate {
  id: number;
  name: string;
  periods: number;
  periodDuration: number;
  breakDuration: number;
  mainBreakDuration: number;
  mainBreakAfterPeriod: number;
}

export interface ComputedPeriod {
  periodNumber: number;
  periodName: string;
  startTime: string;
  endTime: string;
  duration: number;
  type: 'class' | 'break' | 'main_break';
}

// ─── MOCK DATA ────────────────────────────────────────────────────────────

const mockTemplates: Record<number, ScheduleTemplate> = {
  1: {
    id: 1,
    name: 'Normal Day',
    periods: 8,
    periodDuration: 40,
    breakDuration: 5,
    mainBreakDuration: 30,
    mainBreakAfterPeriod: 4,
  },
  2: {
    id: 2,
    name: 'Short Day',
    periods: 6,
    periodDuration: 30,
    breakDuration: 0,
    mainBreakDuration: 15,
    mainBreakAfterPeriod: 3,
  },
  3: {
    id: 3,
    name: 'Exam Day',
    periods: 4,
    periodDuration: 60,
    breakDuration: 10,
    mainBreakDuration: 20,
    mainBreakAfterPeriod: 2,
  },
};

// ─── HELPER FUNCTIONS ─────────────────────────────────────────────────────

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

function generatePeriodsFromTemplate(
  template: ScheduleTemplate,
  startTime: string = '07:25'
): ComputedPeriod[] {
  const periods: ComputedPeriod[] = [];
  let currentTime = timeToMinutes(startTime);

  for (let i = 1; i <= template.periods; i++) {
    // Add class period
    const periodStart = currentTime;
    const periodEnd = currentTime + template.periodDuration;

    periods.push({
      periodNumber: i,
      periodName: `Period ${i}`,
      startTime: minutesToTime(periodStart),
      endTime: minutesToTime(periodEnd),
      duration: template.periodDuration,
      type: 'class',
    });

    currentTime = periodEnd;

    // Add main break after specified period
    if (i === template.mainBreakAfterPeriod) {
      const breakStart = currentTime;
      const breakEnd = currentTime + template.mainBreakDuration;

      periods.push({
        periodNumber: 0,
        periodName: 'Main Break',
        startTime: minutesToTime(breakStart),
        endTime: minutesToTime(breakEnd),
        duration: template.mainBreakDuration,
        type: 'main_break',
      });

      currentTime = breakEnd;
    }
    // Add regular break between periods (if not last period and break duration > 0)
    else if (i < template.periods && template.breakDuration > 0) {
      const breakStart = currentTime;
      const breakEnd = currentTime + template.breakDuration;

      periods.push({
        periodNumber: 0,
        periodName: 'Break',
        startTime: minutesToTime(breakStart),
        endTime: minutesToTime(breakEnd),
        duration: template.breakDuration,
        type: 'break',
      });

      currentTime = breakEnd;
    }
  }

  return periods;
}

// ─── SERVICE CLASS ────────────────────────────────────────────────────────

export class PeriodDetectionService {
  private static periodsCache: Map<string, ComputedPeriod[]> = new Map();

  /**
   * Get computed periods for a specific date and template
   */
  static getComputedPeriods(
    templateId: number,
    date: Date = new Date()
  ): ComputedPeriod[] {
    const cacheKey = `${templateId}-${date.toISOString().split('T')[0]}`;

    // Check cache
    if (this.periodsCache.has(cacheKey)) {
      return this.periodsCache.get(cacheKey)!;
    }

    // Generate periods
    const template = mockTemplates[templateId];
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const periods = generatePeriodsFromTemplate(template);

    // Cache for future use
    this.periodsCache.set(cacheKey, periods);

    return periods;
  }

  /**
   * Get current period based on current time
   */
  static getCurrentPeriod(
    templateId: number,
    date: Date = new Date(),
    currentTime?: string
  ): CurrentPeriod | null {
    const periods = this.getComputedPeriods(templateId, date);
    const now = currentTime ? timeToMinutes(currentTime) : timeToMinutes(
      `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    );

    for (const period of periods) {
      const start = timeToMinutes(period.startTime);
      const end = timeToMinutes(period.endTime);

      if (now >= start && now < end) {
        const timeRemaining = Math.floor((end - now));

        return {
          periodNumber: period.periodNumber,
          periodName: period.periodName,
          startTime: period.startTime,
          endTime: period.endTime,
          timeRemaining,
          type: period.type,
          duration: period.duration,
        };
      }
    }

    return null;
  }

  /**
   * Get next period
   */
  static getNextPeriod(
    templateId: number,
    date: Date = new Date(),
    currentTime?: string
  ): CurrentPeriod | null {
    const periods = this.getComputedPeriods(templateId, date);
    const now = currentTime ? timeToMinutes(currentTime) : timeToMinutes(
      `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    );

    for (const period of periods) {
      const start = timeToMinutes(period.startTime);

      if (start > now) {
        const timeUntil = Math.floor((start - now));

        return {
          periodNumber: period.periodNumber,
          periodName: period.periodName,
          startTime: period.startTime,
          endTime: period.endTime,
          timeRemaining: timeUntil,
          type: period.type,
          duration: period.duration,
        };
      }
    }

    return null;
  }

  /**
   * Calculate dynamic exit timeout based on period duration
   * Formula: timeout = period_duration * 0.125 (12.5%)
   * 
   * Examples:
   * - 40 min period → 5 min timeout
   * - 30 min period → 3.75 min timeout (rounded to 4)
   * - 60 min period → 7.5 min timeout (rounded to 8)
   */
  static calculateExitTimeout(periodDuration: number): number {
    const timeout = Math.ceil(periodDuration * 0.125);
    // Minimum 2 minutes, maximum 10 minutes
    return Math.max(2, Math.min(10, timeout));
  }

  /**
   * Get exit timeout for current period
   */
  static getCurrentExitTimeout(
    templateId: number,
    date: Date = new Date(),
    currentTime?: string
  ): number {
    const currentPeriod = this.getCurrentPeriod(templateId, date, currentTime);

    if (!currentPeriod || currentPeriod.type !== 'class') {
      return 5; // Default 5 minutes for breaks
    }

    return this.calculateExitTimeout(currentPeriod.duration);
  }

  /**
   * Check if currently in a break
   */
  static isBreakTime(
    templateId: number,
    date: Date = new Date(),
    currentTime?: string
  ): boolean {
    const currentPeriod = this.getCurrentPeriod(templateId, date, currentTime);
    return currentPeriod?.type === 'break' || currentPeriod?.type === 'main_break';
  }

  /**
   * Get all periods for a day (for display)
   */
  static getAllPeriods(
    templateId: number,
    date: Date = new Date()
  ): ComputedPeriod[] {
    return this.getComputedPeriods(templateId, date);
  }

  /**
   * Get period by number
   */
  static getPeriodByNumber(
    templateId: number,
    periodNumber: number,
    date: Date = new Date()
  ): ComputedPeriod | null {
    const periods = this.getComputedPeriods(templateId, date);
    return periods.find(p => p.periodNumber === periodNumber && p.type === 'class') || null;
  }

  /**
   * Clear cache (useful when templates change)
   */
  static clearCache(): void {
    this.periodsCache.clear();
  }

  /**
   * Get schedule summary for display
   */
  static getScheduleSummary(templateId: number): {
    totalPeriods: number;
    totalDuration: number; // minutes
    schoolStart: string;
    schoolEnd: string;
  } {
    const periods = this.getComputedPeriods(templateId);
    const classPeriods = periods.filter(p => p.type === 'class');

    return {
      totalPeriods: classPeriods.length,
      totalDuration: periods[periods.length - 1]
        ? timeToMinutes(periods[periods.length - 1].endTime) - timeToMinutes(periods[0].startTime)
        : 0,
      schoolStart: periods[0]?.startTime || '07:25',
      schoolEnd: periods[periods.length - 1]?.endTime || '13:45',
    };
  }
}

// ─── USAGE EXAMPLES ───────────────────────────────────────────────────────

/*
// Get current period
const current = PeriodDetectionService.getCurrentPeriod(1); // Template ID 1 (Normal Day)
console.log(current);
// {
//   periodNumber: 4,
//   periodName: "Period 4",
//   startTime: "09:40",
//   endTime: "10:20",
//   timeRemaining: 15,
//   type: "class",
//   duration: 40
// }

// Get next period
const next = PeriodDetectionService.getNextPeriod(1);
console.log(next);

// Get dynamic exit timeout
const timeout = PeriodDetectionService.getCurrentExitTimeout(1);
console.log(timeout); // 5 minutes for 40-min period

// Check if break time
const isBreak = PeriodDetectionService.isBreakTime(1);
console.log(isBreak); // false

// Get all periods for display
const allPeriods = PeriodDetectionService.getAllPeriods(1);
console.log(allPeriods);

// Get schedule summary
const summary = PeriodDetectionService.getScheduleSummary(1);
console.log(summary);
// {
//   totalPeriods: 8,
//   totalDuration: 385,
//   schoolStart: "07:25",
//   schoolEnd: "13:45"
// }
*/
