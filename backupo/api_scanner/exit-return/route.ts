/**
 * API Route: Scanner Exit Return
 * Handles QR scan for student return from exit
 */

import { NextRequest, NextResponse } from 'next/server';
import { markExitReturnedByQR } from '@/lib/api/server/mutations/exits';
import { createClient } from '@/lib/supabase/server';
import { withCSRFProtection } from '@/lib/middleware/csrf-protection';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const csrfCheck = await withCSRFProtection(request);
    if (!csrfCheck.valid) {
      return NextResponse.json(
        { success: false, error: 'CSRF validation failed' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { qrData, exitId } = body;

    if (!qrData) {
      return NextResponse.json(
        { success: false, error: 'QR data required' },
        { status: 400 }
      );
    }

    // Call server mutation
    const result = await markExitReturnedByQR(qrData, exitId);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      actualDurationMinutes: result.actualDurationMinutes,
    });
  } catch (error) {
    console.error('Exit return API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
