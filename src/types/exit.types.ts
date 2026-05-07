import type { StudentProfile } from "./student.types";

export type ExitStatus = "open" | "returned" | "cancelled" | "overdue";
export type ExitDestination = "clinic" | "counselor" | "administration" | "library" | "other";

export interface ExitRequest {
  id: string;
  schoolId: string;
  studentId: string;
  destination: ExitDestination | string;
  reason: string | null;
  status: ExitStatus;
  requestedBy: string;
  approvedBy: string | null;
  returnedBy: string | null;
  requestedAt: string;
  expectedReturnAt: string | null;
  returnedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExitRequestWithStudent extends ExitRequest {
  student: StudentProfile;
}

export interface ExitScanLog {
  id: string;
  schoolId: string;
  exitRequestId: string;
  studentId: string;
  cardId: string | null;
  action: "created" | "departed" | "returned" | "checked";
  scannedBy: string | null;
  scannedAt: string;
}
