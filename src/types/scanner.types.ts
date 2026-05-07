import type { Student } from "./student.types";

export type ScannerMode = "attendance" | "behavior" | "exit" | "checker";
export type ScannerAction = "mark_present" | "select_student" | "create_exit" | "return_exit" | "check_status";

export interface QRScanResult {
  ok: boolean;
  studentId?: string;
  cardId?: string;
  student?: Student;
  action?: ScannerAction | string;
  message?: string;
  error?: string;
}

export interface ParsedQrCode {
  raw: string;
  cardId: string | null;
  token: string | null;
}
