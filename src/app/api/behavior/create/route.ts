/**
 * POST /api/behavior/create
 * 
 * Create a new behavior incident
 * 
 * Role: Teacher
 * 
 * Request Body:
 * - student_id: string (required)
 * - type: 'positive' | 'negative' (required)
 * - incident_type: string (required)
 * - severity_level: 'level_1' | 'level_2' | 'level_3' (required)
 * - description: string (required)
 * - description_ar: string (optional)
 * - location: string (optional)
 * - incident_time: string (required, ISO 8601)
 * 
 * Response:
 * - success: boolean
 * - data: BehaviorRecord | null
 * - error: string | null
 */

import { NextRequest, NextResponse } from 'next/server';
import { createBehaviorIncident } from '@/lib/api/server/mutations/behavior';
import { z } from 'zod';

const CreateBehaviorSchema = z.object({
  student_id: z.union([z.string(), z.number()]).transform(val => String(val)),
  type: z.enum(['positive', 'negative']),
  incident_type: z.string().min(1, 'Incident type is required'),
  severity_level: z.enum(['level_1', 'level_2', 'level_3']),
  description: z.string().min(1, 'Description is required'),
  description_ar: z.string().optional(),
  location: z.string().optional(),
  incident_time: z.string().datetime(),
});

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const validatedData = CreateBehaviorSchema.parse(body);

    // Call server mutation
    const result = await createBehaviorIncident(validatedData);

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
    console.error('API Error - Create Behavior:', error);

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
