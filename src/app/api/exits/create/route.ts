/**
 * POST /api/exits/create
 * 
 * Create a new exit request
 * 
 * Role: Teacher
 * 
 * Request Body:
 * - studentId: string (required)
 * - reason: string (required)
 * - destinationId: string | null (optional)
 * - durationMinutes: number (optional, default: 15)
 * 
 * Response:
 * - success: boolean
 * - data: ExitRequest | null
 * - error: string | null
 */

import { NextRequest, NextResponse } from 'next/server';
import { createExitRequest } from '@/lib/api/server/mutations/exits';
import { z } from 'zod';

const CreateExitSchema = z.object({
  studentId: z.string().uuid('Invalid student ID'),
  reason: z.string().min(1, 'Reason is required'),
  destinationId: z.string().uuid().nullable().optional(),
  durationMinutes: z.number().int().positive().max(240).optional().default(15),
});

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const { studentId, reason, destinationId, durationMinutes } = CreateExitSchema.parse(body);

    // Call server mutation
    const result = await createExitRequest(
      studentId,
      reason,
      destinationId || null,
      durationMinutes
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error, data: null },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: true, data: result.data, error: null },
      { status: 201 }
    );
  } catch (error) {
    console.error('API Error - Create Exit:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Validation error: ' + error.issues.map((e: z.ZodIssue) => e.message).join(', '),
          data: null 
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error', data: null },
      { status: 500 }
    );
  }
}
