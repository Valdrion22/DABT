/**
 * POST /api/exits/return
 * 
 * Mark a student as returned from exit
 * 
 * Role: Teacher, Attendance Officer, Student Affairs
 * 
 * Request Body:
 * - exitId: string (required)
 * - verificationMethod: 'qr_scan' | 'manual_button' (optional, default: 'manual_button')
 * 
 * Response:
 * - success: boolean
 * - actualDurationMinutes: number | null
 * - error: string | null
 */

import { NextRequest, NextResponse } from 'next/server';
import { markExitReturned } from '@/lib/api/server/mutations/exits';
import { z } from 'zod';

const MarkReturnedSchema = z.object({
  exitId: z.string().uuid('Invalid exit ID'),
  verificationMethod: z.enum(['qr_scan', 'manual_button']).optional().default('manual_button'),
});

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const { exitId, verificationMethod } = MarkReturnedSchema.parse(body);

    // Call server mutation
    const result = await markExitReturned(exitId, verificationMethod);

    if (!result.success) {
      // Special handling for SCAN_REQUIRED
      if (result.error === 'SCAN_REQUIRED') {
        return NextResponse.json(
          { 
            success: false, 
            error: 'SCAN_REQUIRED',
            message: result.message || 'Random verification check - please scan student QR code',
          },
          { status: 403 }
        );
      }

      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        success: true, 
        actualDurationMinutes: result.actualDurationMinutes || null,
        error: null 
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('API Error - Mark Returned:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Validation error: ' + error.issues.map((e: z.ZodIssue) => e.message).join(', '),
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
