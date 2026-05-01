/**
 * CSRF Token Endpoint
 * 
 * Provides CSRF tokens to authenticated clients
 * Call this on app initialization to get a token
 * 
 * @example
 * ```typescript
 * const response = await fetch('/api/csrf');
 * const { token } = await response.json();
 * // Use token in subsequent requests
 * ```
 */

import { NextRequest } from 'next/server';
import { getCSRFToken } from '@/lib/middleware/csrf-protection';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  return getCSRFToken(request);
}
