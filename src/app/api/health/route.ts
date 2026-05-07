/**
 * Health Check API
 *
 * Contract (docs/faang-readiness/08-observability-operations.md):
 *   - Safe to expose internally; never leaks secrets, env values, or PII.
 *   - Short dependency checks (timeout-bounded).
 *   - Returns 200 for healthy/degraded, 503 only when an alert should fire.
 *
 * Response shape:
 *   {
 *     ok: boolean,
 *     status: 'healthy' | 'degraded' | 'unhealthy',
 *     timestamp: ISO8601,
 *     version: string,
 *     uptime: seconds,
 *     checks: { app, supabase, requiredEnv, ... },
 *   }
 */

import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const REQUIRED_ENV = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
];

const SUPABASE_PROBE_TIMEOUT_MS = 1500;

type CheckStatus = 'ok' | 'fail' | 'skip';

interface HealthResponse {
  ok: boolean;
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  uptime: number;
  checks: {
    app: CheckStatus;
    requiredEnv: CheckStatus;
    supabase: CheckStatus;
  };
  durationMs: number;
}

async function probeSupabase(): Promise<CheckStatus> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return 'skip';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SUPABASE_PROBE_TIMEOUT_MS);
  try {
    // Hit the auth health endpoint - cheap, public, returns 200 when reachable.
    const response = await fetch(`${url}/auth/v1/health`, {
      method: 'GET',
      headers: { apikey: anonKey },
      signal: controller.signal,
      cache: 'no-store',
    });
    return response.ok ? 'ok' : 'fail';
  } catch {
    return 'fail';
  } finally {
    clearTimeout(timer);
  }
}

function checkRequiredEnv(): CheckStatus {
  return REQUIRED_ENV.every((key) => Boolean(process.env[key])) ? 'ok' : 'fail';
}

export async function GET() {
  const started = Date.now();

  const requiredEnv = checkRequiredEnv();
  const supabase = await probeSupabase();

  let overall: HealthResponse['status'] = 'healthy';
  if (requiredEnv === 'fail' || supabase === 'fail') {
    overall = 'unhealthy';
  } else if (supabase === 'skip') {
    overall = 'degraded';
  }

  const body: HealthResponse = {
    ok: overall !== 'unhealthy',
    status: overall,
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '0.1.0',
    uptime: typeof process.uptime === 'function' ? Math.round(process.uptime()) : 0,
    checks: {
      app: 'ok',
      requiredEnv,
      supabase,
    },
    durationMs: Date.now() - started,
  };

  return NextResponse.json(body, {
    status: overall === 'unhealthy' ? 503 : 200,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Content-Type': 'application/json',
    },
  });
}
