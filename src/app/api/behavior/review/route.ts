/**
 * POST /api/behavior/review
 * 
 * Review a behavior incident (update status)
 * 
 * Role: Principal, Student Affairs
 * 
 * Request Body:
 * - incidentId: number (required)
 * - status: 'pending' | 'in_progress' | 'resolved' (required)
 * 
 * Response:
 * - success: boolean
 * - error: string | null
 */

import { NextRequest, NextResponse } from 'next/server';
import { updateBehaviorIncidentStatus } from '@/lib/api/server/mutations/behavior';
import { z } from 'zod';

const ReviewBehaviorSchema = z.object({
  incidentId: z.number().int().positive(),
  status: z.enum(['pending', 'in_progress', 'resolved']),
});

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const { incidentId, status } = ReviewBehaviorSchema.parse(body);

    // Call server mutation
    const result = await updateBehaviorIncidentStatus(String(incidentId), status);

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
    console.error('API Error - Review Behavior:', error);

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
