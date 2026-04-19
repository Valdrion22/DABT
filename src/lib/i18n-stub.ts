/**
 * Translation stub with English text mappings
 * Provides proper English translations for all UI text
 */

const translations: Record<string, string> = {
  // Greetings
  'greeting.morning': 'Good morning',
  'greeting.afternoon': 'Good afternoon',
  'greeting.evening': 'Good evening',
  
  // Dashboard
  'dashboard.welcome': 'Welcome',
  'dashboard.teacherSubtitle': 'Your teaching dashboard',
  
  // Stats
  'stats.attendanceRate': 'Attendance Rate',
  'stats.studentsMarked': 'Students Marked',
  'stats.classesToday': 'Classes Today',
  'stats.needsAttention': 'Needs Attention',
  'stats.students': 'Students',
  'stats.activeExits': 'Active Exits',
  'stats.incidentsToday': 'Incidents Today',
  'stats.onTrack': 'On track',
  'stats.pending': 'pending',
  'stats.completed': 'completed',
  'stats.classesNeedAttendance': 'classes need attendance',
  
  // Actions
  'actions.takeAttendance': 'Take Attendance',
  'actions.exitRequests': 'Exit Requests',
  'actions.behavior': 'Behavior',
  'actions.students': 'Students',
  'actions.findStudent': 'Find Student',
  'actions.reports': 'Reports',
  'actions.settings': 'Settings',
  
  // Schedule
  'schedule.currentClass': 'Current Class',
  'schedule.nextLesson': 'Next Lesson',
  'schedule.upcomingClasses': 'Upcoming Classes',
  'schedule.scheduleForToday': 'Schedule for Today',
  'schedule.noClassesToday': 'No Classes Today',
  'schedule.noClassesDescription': 'You have no scheduled classes for today. Enjoy your day!',
  'schedule.noCurrentClass': 'No Current Class',
  'schedule.noCurrentClassDescription': 'No class is currently in session. Check your upcoming schedule below.',
  'schedule.notMarked': 'Not marked',
  'schedule.notStarted': 'Not Started',
  'schedule.takeAttendance': 'Take Attendance',
  'schedule.markNow': 'Mark Now',
  'schedule.grade': 'Grade',
  'schedule.period': 'Period',
  
  // Common
  'common.loading': 'Loading',
  'common.grade': 'Grade',
  'common.room': 'Room',
  'common.showMore': 'Show More',
  'common.showLess': 'Show Less',
  
  // Time
  'time.today': 'Today',
  
  // Alerts
  'alerts.needsAttention': 'Needs Attention',
  
  // Messages
  'messages.yourClasses': 'Your classes',
  'messages.schoolWide': 'School-wide',
  'messages.principalDashboard': 'Principal Dashboard',
  'messages.principalAccess': 'You have full access to all school data and reports',
  'messages.teacherDashboard': 'Teacher Dashboard',
  'messages.teacherAccess': 'Manage your classes, attendance, and student behavior',
  
  // Activity
  'activity.attendanceRecorded': 'Attendance recorded',
  'activity.behaviorIncident': 'Behavior incident',
  'activity.exitRequest': 'Exit request',
  'activity.student': 'Student',
  
  // Recent Activity
  'recentActivity': 'Recent Activity',
  'noActivity': 'No recent activity',
  
  // Analytics
  'analytics': 'Analytics',
  
  // Attendance
  'attendance.takeAttendance': 'Take Attendance',
};

export function useTranslation() {
  return {
    t: (key: string, fallback?: string) => translations[key] || fallback || key,
    language: 'en',
    isArabic: false,
    isRTL: false,
    direction: 'ltr' as const,
    isReady: true,
  };
}

export function useLanguage() {
  return {
    language: 'en' as const,
    setLanguage: () => {},
    toggleLanguage: () => {},
    isRTL: false,
    direction: 'ltr' as const,
    textAlign: 'left' as const,
  };
}
