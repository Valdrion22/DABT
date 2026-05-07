/**
 * POST /api/exits/approve
 * 
 * Approve an exit request
 * 
 * Role: Attendance Officer
 * 
 * Request Body:
 * - exitId: number (required)
 * 
 * Response:
 * - success: boolean
 * - error: string | null
 */

import { NextRequest, NextResponse } from 'next/server';
import { approveExit } from '@/lib/api/server/mutations/exits';
import { z } from 'zod';

const ApproveExitSchema = z.object({
  exitId: z.number().int().positive(),
});

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const { exitId } = ApproveExitSchema.parse(body);

    // Call server mutation
    const result = await approveExit(exitId);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: true, error: null },
      { status: 200 }
    );
  } catch (error) {
    console.error('API Error - Approve Exit:', error);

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
