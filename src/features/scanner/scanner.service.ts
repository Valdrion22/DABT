import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { QRScanResult, ScannerMode } from "./scanner.types";
import { markStudentPresent } from "@/db/mutations/attendance.mutations";
import { getStudentByQrCode } from "@/db/queries/cards.queries";
import { parseQrCode } from "./scanner.utils";

export async function resolveScan(
  supabase: SupabaseClient<Database>,
  params: {
    qrCode: string;
    mode: ScannerMode;
    schoolId?: string;
    sessionId?: string;
    actorProfileId?: string;
  },
): Promise<QRScanResult> {
  const parsed = parseQrCode(params.qrCode);

  if (!parsed.token) {
    return { ok: false, error: "Empty QR code" };
  }

  const { data, error } = await getStudentByQrCode(supabase, {
    schoolId: params.schoolId,
    qrCode: parsed.token,
  });

  if (error || !data) {
    return { ok: false, error: "Card not found or inactive" };
  }

  const cardId = data.id as string;
  const student = data.students;
  const studentId = data.student_id as string;

  if (params.mode === "attendance") {
    if (!params.sessionId || !params.actorProfileId || !params.schoolId) {
      return {
        ok: true,
        studentId,
        cardId,
        student,
        action: "mark_present",
        message: "Student resolved",
      };
    }

    const result = await markStudentPresent(supabase, {
      schoolId: params.schoolId,
      sessionId: params.sessionId,
      studentId,
      cardId,
      status: "present",
      markedBy: params.actorProfileId,
    });

    if (result.error) {
      return { ok: false, studentId, cardId, student, error: result.error.message };
    }

    return {
      ok: true,
      studentId,
      cardId,
      student,
      action: "mark_present",
      message: "Attendance saved",
    };
  }

  const actionByMode = {
    behavior: "select_student",
    exit: "create_exit",
    checker: "check_status",
  } as const;

  return {
    ok: true,
    studentId,
    cardId,
    student,
    action: actionByMode[params.mode],
    message: "Student resolved",
  };
}
