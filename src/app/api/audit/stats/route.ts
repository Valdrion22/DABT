/**
 * API Route: Audit Statistics
 * Get audit trail statistics for monitoring dashboard
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('school_id, role:active_role')
      .eq('auth_user_id', user.id)
      .single();

    if (!profile?.school_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Only principal/admin can view audit stats
    if (!['principal', 'vice_principal', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get('days') || '7');

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get audit trail stats
    const { data: auditStats } = await supabase
      .from('audit_trail')
      .select('action, created_at')
      .eq('school_id', profile.school_id)
      .gte('created_at', startDate.toISOString());

    if (!auditStats) {
      return NextResponse.json({
        totalEvents: 0,
        eventsByAction: {},
        recentEvents: [],
      });
    }

    // Count by action
    const eventsByAction: Record<string, number> = {};
    for (const event of auditStats) {
      eventsByAction[event.action] = (eventsByAction[event.action] || 0) + 1;
    }

    // Get recent events (last 50)
    const { data: recentEvents } = await supabase
      .from('audit_trail')
      .select('*')
      .eq('school_id', profile.school_id)
      .order('created_at', { ascending: false })
      .limit(50);

    return NextResponse.json({
      totalEvents: auditStats.length,
      eventsByAction,
      recentEvents: recentEvents || [],
      stats: {
        autoApprovals: eventsByAction['exit_auto_approved'] || 0,
        randomChecksTriggered: eventsByAction['exit_random_check_triggered'] || 0,
        randomChecksBypassed: eventsByAction['exit_random_check_bypassed'] || 0,
        expiredCardBlocks: eventsByAction['health_card_expired_blocked'] || 0,
        concurrentExitBlocks: eventsByAction['exit_concurrent_blocked'] || 0,
        schoolHoursBlocks: eventsByAction['exit_school_hours_blocked'] || 0,
        workflowBlocks: eventsByAction['behavior_workflow_blocked'] || 0,
        rateLimitExceeded: eventsByAction['rate_limit_exceeded'] || 0,
        referralArrivals: eventsByAction['referral_arrival_verified'] || 0,
      },
    });
  } catch (error) {

    console.error('Error fetching audit stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
