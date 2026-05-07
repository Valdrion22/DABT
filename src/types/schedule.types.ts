export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface DayTemplate {
  id: string;
  schoolId: string;
  name: string;
  dayOfWeek: DayOfWeek | null;
  isDefault: boolean;
  isActive: boolean;
}

export interface Period {
  id: string;
  schoolId: string;
  dayTemplateId: string;
  periodNumber: number;
  name: string;
  startsAt: string;
  endsAt: string;
  isAttendancePeriod: boolean;
}

export interface TeacherSchedule {
  id: string;
  schoolId: string;
  teacherProfileId: string;
  classId: string;
  sectionId: string;
  periodId: string;
  academicYearId: string;
  isActive: boolean;
}

export interface SchoolDayOverride {
  id: string;
  schoolId: string;
  date: string;
  kind: "holiday" | "short_day" | "custom";
  dayTemplateId: string | null;
  note: string | null;
}
