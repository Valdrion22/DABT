'use client';

import { EmptyState } from './empty-state';
import {
  AttendanceEmptyIcon,
  BehaviorEmptyIcon,
  ExitEmptyIcon,
  NotificationsEmptyIcon,
  StudentsEmptyIcon,
  ConsentFormsEmptyIcon,
  TimelineEmptyIcon,
  IncidentsEmptyIcon,
  HealthCardsEmptyIcon,
  SponsorsEmptyIcon,
  GenericEmptyIcon,
  ClassesEmptyIcon,
  ReportsEmptyIcon,
  MessagesEmptyIcon,
  AssignmentsEmptyIcon,
  GradesEmptyIcon,
  SearchEmptyIcon,
  PaymentsEmptyIcon,
} from './animated-icons';

interface EmptyStatePresetProps {
  action?: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  language?: 'ar' | 'en';
}

// ============================================================================
// Attendance Empty States
// ============================================================================
export function AttendanceEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<AttendanceEmptyIcon />}
      title={language === 'ar' ? 'لا توجد سجلات حضور' : 'No Attendance Records'}
      description={
        language === 'ar'
          ? 'لم يتم تسجيل أي حضور بعد. ابدأ بمسح بطاقات الطلاب.'
          : 'No attendance has been recorded yet. Start by scanning student cards.'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Behavior Empty States
// ============================================================================
export function BehaviorEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<BehaviorEmptyIcon />}
      title={
        language === 'ar' ? 'لا توجد سجلات سلوكية' : 'No Behavior Records'
      }
      description={
        language === 'ar'
          ? 'لم يتم تسجيل أي حوادث سلوكية. هذا رائع!'
          : 'No behavior incidents have been recorded. That\'s great!'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

export function BehaviorNeedsAttentionEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<BehaviorEmptyIcon />}
      title={
        language === 'ar' ? 'لا يوجد طلاب يحتاجون اهتمام' : 'No Students Need Attention'
      }
      description={
        language === 'ar'
          ? 'جميع الطلاب في حالة سلوكية جيدة'
          : 'All students are in good behavioral standing'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Exit Requests Empty States
// ============================================================================
export function ExitRequestsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<ExitEmptyIcon />}
      title={language === 'ar' ? 'لا توجد طلبات خروج' : 'No Exit Requests'}
      description={
        language === 'ar'
          ? 'لم يتم تقديم أي طلبات خروج حتى الآن'
          : 'No exit requests have been submitted yet'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

export function ActiveExitsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<ExitEmptyIcon />}
      title={language === 'ar' ? 'لا توجد خروجات نشطة' : 'No Active Exits'}
      description={
        language === 'ar'
          ? 'جميع الطلاب داخل المدرسة حالياً'
          : 'All students are currently inside the school'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

export function LateReturnAlertsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<ExitEmptyIcon />}
      title={language === 'ar' ? 'لا توجد تنبيهات تأخير' : 'No Late Return Alerts'}
      description={
        language === 'ar'
          ? 'جميع الطلاب عادوا في الوقت المحدد'
          : 'All students returned on time'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Notifications Empty States
// ============================================================================
export function NotificationsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<NotificationsEmptyIcon />}
      title={language === 'ar' ? 'لا توجد إشعارات' : 'No Notifications'}
      description={
        language === 'ar'
          ? 'ستظهر الإشعارات الجديدة هنا'
          : 'New notifications will appear here'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

export function UnreadNotificationsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<NotificationsEmptyIcon />}
      title={
        language === 'ar' ? 'لا توجد إشعارات جديدة' : 'No New Notifications'
      }
      description={
        language === 'ar'
          ? 'لقد قرأت جميع الإشعارات'
          : 'You\'ve read all notifications'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Students Empty States
// ============================================================================
export function StudentsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<StudentsEmptyIcon />}
      title={language === 'ar' ? 'لا يوجد طلاب' : 'No Students Found'}
      description={
        language === 'ar'
          ? 'لم يتم العثور على أي طلاب. جرب البحث بمعايير مختلفة.'
          : 'No students found. Try searching with different criteria.'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Consent Forms Empty States
// ============================================================================
export function ConsentFormsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<ConsentFormsEmptyIcon />}
      title={
        language === 'ar' ? 'لا توجد نماذج موافقة' : 'No Consent Forms'
      }
      description={
        language === 'ar'
          ? 'لم يتم إنشاء أي نماذج موافقة بعد'
          : 'No consent forms have been created yet'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Timeline/Events Empty States
// ============================================================================
export function TimelineEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<TimelineEmptyIcon />}
      title={language === 'ar' ? 'لا توجد أحداث' : 'No Events Found'}
      description={
        language === 'ar'
          ? 'لم يتم تسجيل أي أحداث لهذا الطالب'
          : 'No events have been recorded for this student'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

export function RecordsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<TimelineEmptyIcon />}
      title={language === 'ar' ? 'لا توجد سجلات' : 'No Records Found'}
      description={
        language === 'ar'
          ? 'لم يتم العثور على أي سجلات'
          : 'No records were found'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Incidents Empty States
// ============================================================================
export function IncidentsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<IncidentsEmptyIcon />}
      title={language === 'ar' ? 'لا توجد حوادث' : 'No Incidents'}
      description={
        language === 'ar'
          ? 'لم يتم تسجيل أي حوادث'
          : 'No incidents have been recorded'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

export function ReferralsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<IncidentsEmptyIcon />}
      title={language === 'ar' ? 'لا توجد إحالات' : 'No Referrals'}
      description={
        language === 'ar'
          ? 'لم يتم تقديم أي إحالات إدارية'
          : 'No administrative referrals have been submitted'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Health Cards Empty States
// ============================================================================
export function HealthCardsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<HealthCardsEmptyIcon />}
      title={
        language === 'ar' ? 'لا توجد بطاقات صحية' : 'No Health Cards'
      }
      description={
        language === 'ar'
          ? 'لم يتم إصدار أي بطاقات صحية لهذا الطالب'
          : 'No health cards have been issued for this student'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

export function HealthChecksEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<HealthCardsEmptyIcon />}
      title={language === 'ar' ? 'لا توجد فحوصات بعد' : 'No Checks Yet'}
      description={
        language === 'ar'
          ? 'لم يتم إجراء أي فحوصات صحية'
          : 'No health checks have been performed'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Sponsors Empty States
// ============================================================================
export function SponsorsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<SponsorsEmptyIcon />}
      title={language === 'ar' ? 'لا يوجد رعاة' : 'No Sponsors'}
      description={
        language === 'ar'
          ? 'لم يتم إضافة أي رعاة بعد'
          : 'No sponsors have been added yet'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Generic Empty State
// ============================================================================
export function GenericEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
  title,
  description,
}: EmptyStatePresetProps & { title?: string; description?: string }) {
  return (
    <EmptyState
      icon={<GenericEmptyIcon />}
      title={title || (language === 'ar' ? 'لا توجد بيانات' : 'No Data')}
      description={
        description ||
        (language === 'ar'
          ? 'لا توجد بيانات لعرضها حالياً'
          : 'No data available to display')
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Schedule Empty State
// ============================================================================
export function ScheduleEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<TimelineEmptyIcon />}
      title={
        language === 'ar' ? 'لا توجد حصص مجدولة' : 'No Scheduled Classes'
      }
      description={
        language === 'ar'
          ? 'لا توجد حصص مجدولة لك في هذا اليوم'
          : 'You have no scheduled classes for today'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Audit Trail Empty State
// ============================================================================
export function AuditTrailEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<TimelineEmptyIcon />}
      title={language === 'ar' ? 'لا توجد تعديلات' : 'No Edits Recorded'}
      description={
        language === 'ar'
          ? 'لم يتم إجراء أي تعديلات على هذا السجل'
          : 'No edits have been made to this record'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Attendance Issues Empty State
// ============================================================================
export function AttendanceIssuesEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<AttendanceEmptyIcon />}
      title={
        language === 'ar'
          ? 'لا توجد مشاكل حضور اليوم'
          : 'No Attendance Issues Today'
      }
      description={
        language === 'ar'
          ? 'جميع الطلاب حاضرون'
          : 'All students are present'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Classes/Sections Empty State
// ============================================================================
export function ClassesEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<ClassesEmptyIcon />}
      title={language === 'ar' ? 'لا توجد فصول' : 'No Classes Found'}
      description={
        language === 'ar'
          ? 'لم يتم إنشاء أي فصول دراسية بعد'
          : 'No classes have been created yet'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Reports/Analytics Empty State
// ============================================================================
export function ReportsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<ReportsEmptyIcon />}
      title={language === 'ar' ? 'لا توجد تقارير' : 'No Reports Available'}
      description={
        language === 'ar'
          ? 'لم يتم إنشاء أي تقارير بعد'
          : 'No reports have been generated yet'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Messages/Communication Empty State
// ============================================================================
export function MessagesEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<MessagesEmptyIcon />}
      title={language === 'ar' ? 'لا توجد رسائل' : 'No Messages'}
      description={
        language === 'ar'
          ? 'لم تتلق أي رسائل بعد'
          : 'You haven\'t received any messages yet'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Assignments/Tasks Empty State
// ============================================================================
export function AssignmentsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<AssignmentsEmptyIcon />}
      title={language === 'ar' ? 'لا توجد واجبات' : 'No Assignments'}
      description={
        language === 'ar'
          ? 'لم يتم تعيين أي واجبات بعد'
          : 'No assignments have been assigned yet'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Grades/Scores Empty State
// ============================================================================
export function GradesEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<GradesEmptyIcon />}
      title={language === 'ar' ? 'لا توجد درجات' : 'No Grades Yet'}
      description={
        language === 'ar'
          ? 'لم يتم تسجيل أي درجات بعد'
          : 'No grades have been recorded yet'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Search Results Empty State
// ============================================================================
export function SearchEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<SearchEmptyIcon />}
      title={language === 'ar' ? 'لا توجد نتائج' : 'No Results Found'}
      description={
        language === 'ar'
          ? 'جرب البحث بكلمات مختلفة'
          : 'Try searching with different keywords'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}

// ============================================================================
// Payments/Finance Empty State
// ============================================================================
export function PaymentsEmptyState({
  action,
  className,
  size = 'md',
  language = 'ar',
}: EmptyStatePresetProps) {
  return (
    <EmptyState
      icon={<PaymentsEmptyIcon />}
      title={language === 'ar' ? 'لا توجد مدفوعات' : 'No Payments'}
      description={
        language === 'ar'
          ? 'لم يتم تسجيل أي مدفوعات بعد'
          : 'No payments have been recorded yet'
      }
      action={action}
      className={className}
      size={size}
    />
  );
}
