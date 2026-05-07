import type { StudentProfile } from "./student.types";

export type BehaviorSeverity = "low" | "medium" | "high" | "urgent";
export type BehaviorType = "positive" | "negative";

export interface BehaviorRecord {
  id: string;
  schoolId: string;
  studentId: string;
  recordedBy: string;
  behaviorType: BehaviorType;
  category: string;
  severity: BehaviorSeverity;
  title: string;
  description: string | null;
  occurredAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface BehaviorRecordWithStudent extends BehaviorRecord {
  student: StudentProfile;
}
