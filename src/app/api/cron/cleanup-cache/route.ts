/**
 * Cache Cleanup Cron Job
 * Runs every 6 hours via Supabase pg_cron to delete expired Turso cache entries
 * 
 * Schedule: every 6 hours
 * Triggered by: Supabase pg_cron
 */

import { NextRequest, NextResponse } from 'next/server';
import { cleanupExpired } from '@/lib/cache/turso';

async function cleanupCache(request: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      console.error('[Cache Cleanup] CRON_SECRET is not configured');
      return NextResponse.json({ error: 'Cron endpoint not configured' }, { status: 500 });
    }

    if (authHeader !== `Bearer ${cronSecret}`) {
      console.error('[Cache Cleanup] Unauthorized request');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('[Cache Cleanup] Starting cleanup...');
    
    // Delete expired entries
    await cleanupExpired();
    
    console.log('[Cache Cleanup] Cleanup complete');
    
    return NextResponse.json({ 
      success: true,
      message: 'Cache cleanup completed',
      timestamp: new Date().toISOString()
    });
  } catch (error) {

    console.error('[Cache Cleanup] Error:', error);
    return NextResponse.json(
      { 
        error: 'Cache cleanup failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return cleanupCache(request);
}

export async function POST(request: NextRequest) {
  return cleanupCache(request);
}
