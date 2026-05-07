import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthContext } from "@/lib/supabase/auth";
import { withCSRFProtection } from "@/lib/middleware/csrf-protection";
import { scanQrInputSchema } from "@/types";
import { resolveScan } from "@/features/scanner/scanner.service";

export async function POST(request: NextRequest) {
  try {
    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json({ success: false, error: "CSRF validation failed" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = scanQrInputSchema.safeParse({
      qrCode: body.qrCode ?? body.cardId,
      mode: "attendance",
      sessionId: body.sessionId,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message ?? "Invalid scan payload" },
        { status: 400 },
      );
    }

    const authContext = await getAuthContext();
    if (!authContext) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createClient();
    const result = await resolveScan(supabase, {
      qrCode: parsed.data.qrCode,
      mode: "attendance",
      schoolId: authContext.schoolId,
      sessionId: parsed.data.sessionId,
      actorProfileId: authContext.profile.id,
    });

    if (!result.ok) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      data: {
        studentId: result.studentId,
        cardId: result.cardId,
        status: "present",
        isLate: false,
        lateMinutes: 0,
        scanTime: new Date().toISOString(),
      },
      message: result.message ?? "Attendance saved",
    });
  } catch (error) {
    console.error("Attendance scan error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
