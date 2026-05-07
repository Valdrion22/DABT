import { z } from "zod";

export const uuidSchema = z.string().uuid();

export const scanQrInputSchema = z.object({
  qrCode: z.string().min(1),
  mode: z.enum(["attendance", "behavior", "exit", "checker"]),
  sessionId: z.string().uuid().optional(),
});

export const createAttendanceSessionInputSchema = z.object({
  classId: uuidSchema,
  sectionId: uuidSchema,
  periodId: uuidSchema,
  attendanceDate: z.string().date(),
});

export const markAttendanceInputSchema = z.object({
  sessionId: uuidSchema,
  studentId: uuidSchema,
  cardId: uuidSchema.optional(),
  status: z.enum(["present", "absent", "late", "excused"]).default("present"),
  notes: z.string().max(500).optional(),
});

export const createExitRequestInputSchema = z.object({
  studentId: uuidSchema,
  destination: z.string().min(1).max(80),
  reason: z.string().max(500).optional(),
  expectedReturnAt: z.string().datetime().optional(),
});

export const returnStudentInputSchema = z.object({
  exitRequestId: uuidSchema,
  cardId: uuidSchema.optional(),
});

export const createBehaviorRecordInputSchema = z.object({
  studentId: uuidSchema,
  behaviorType: z.enum(["positive", "negative"]),
  category: z.string().min(1).max(80),
  severity: z.enum(["low", "medium", "high", "urgent"]),
  title: z.string().min(1).max(120),
  description: z.string().max(1000).optional(),
  occurredAt: z.string().datetime().optional(),
});

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };
export type ScanQrInput = z.infer<typeof scanQrInputSchema>;
export type CreateAttendanceSessionInput = z.infer<typeof createAttendanceSessionInputSchema>;
export type MarkAttendanceInput = z.infer<typeof markAttendanceInputSchema>;
export type CreateExitRequestInput = z.infer<typeof createExitRequestInputSchema>;
export type ReturnStudentInput = z.infer<typeof returnStudentInputSchema>;
export type CreateBehaviorRecordInput = z.infer<typeof createBehaviorRecordInputSchema>;
