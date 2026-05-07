export interface Grade {
  id: string;
  schoolId: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface SchoolClass {
  id: string;
  schoolId: string;
  gradeId: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Section {
  id: string;
  schoolId: string;
  classId: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Student {
  id: string;
  schoolId: string;
  studentNumber: string;
  fullNameAr: string;
  fullNameEn: string | null;
  gradeId: string;
  classId: string;
  sectionId: string;
  guardianName: string | null;
  guardianPhone: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudentProfile extends Student {
  gradeName: string;
  className: string;
  sectionName: string;
}

export interface StudentWithClass extends Student {
  grade: Grade;
  class: SchoolClass;
  section: Section;
}
