export type StudentCardStatus = "active" | "inactive" | "lost" | "replaced";

export interface StudentCard {
  id: string;
  schoolId: string;
  studentId: string;
  qrToken: string;
  status: StudentCardStatus;
  issuedAt: string;
  expiresAt: string | null;
  printedAt: string | null;
  printedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CardPrintLog {
  id: string;
  schoolId: string;
  cardId: string;
  studentId: string;
  printedBy: string | null;
  printedAt: string;
  printerName: string | null;
}
