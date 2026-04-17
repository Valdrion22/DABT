/**
 * Scanner Client API
 * Client-side functions for scanner operations
 */

export interface SaveAttendanceRequest {
  sessionId?: string | null;
  studentIds: string[];
  classData?: {
    grade: string;
    section: string;
    subject: string;
    period: number;
  };
}

export interface SaveAttendanceResponse {
  success: boolean;
  sessionId: string;
  message: string;
}

/**
 * Save attendance via API route
 */
export async function saveAttendanceAPI(
  request: SaveAttendanceRequest
): Promise<SaveAttendanceResponse> {
  const response = await fetch('/api/scanner/attendance', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to save attendance');
  }

  return response.json();
}
