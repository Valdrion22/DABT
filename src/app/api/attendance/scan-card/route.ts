import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAuthContext } from '@/lib/supabase/auth';
import { resolveScan } from '@/features/scanner/scanner.service';

// Vercel timeout configuration
export const maxDuration = 5; // 5 seconds max
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // Quick timeout check
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), 4500); // 4.5s internal timeout
    });

    const processRequest = async () => {
      const authContext = await getAuthContext();
      if (!authContext) {
        return NextResponse.json({ ok: false, result: 'error', message: 'Unauthorized' }, { status: 401 });
      }

      const body = await request.json();
      const sessionId = body.sessionId;
      const qrCode = body.rawPayload ?? body.qrCode ?? body.cardId;

      if (!sessionId || !qrCode) {
        return NextResponse.json(
          { ok: false, result: 'invalid_qr', message: 'Missing required fields: sessionId and card payload' },
          { status: 400 },
        );
      }

      const supabase = await createClient();
      const result = await resolveScan(supabase, {
        qrCode: String(qrCode),
        mode: 'attendance',
        schoolId: authContext.schoolId,
        sessionId: String(sessionId),
        actorProfileId: authContext.profile.id,
      });

      if (!result.ok) {
        return NextResponse.json({
          ok: false,
          result: result.error === 'Card not found or inactive' ? 'card_not_found' : 'error',
          message: result.error ?? 'Failed to record attendance',
        });
      }

      return NextResponse.json({
        ok: true,
        result: 'success',
        message: result.message ?? 'Attendance recorded successfully',
        student: result.student,
        record: {
          scannedAt: new Date().toISOString(),
          status: 'present',
        },
      });
    };

    return await Promise.race([processRequest(), timeoutPromise]) as NextResponse;
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`[scan-card] Error after ${duration}ms:`, error);
    
    if (error instanceof Error && error.message === 'Request timeout') {
      return NextResponse.json(
        { ok: false, result: 'timeout', message: 'Request took too long. Please try again.' },
        { status: 504 },
      );
    }
    
    return NextResponse.json(
      { ok: false, result: 'error', message: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 },
    );
  }
}
