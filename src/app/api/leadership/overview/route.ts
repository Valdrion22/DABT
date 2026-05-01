import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getReferralOverview } from '@/lib/queries/leadership-dashboard';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's school_id and role
    const { data: userData } = await supabase
      .from('users')
      .select('school_id, role')
      .eq('id', user.id)
      .single();

    if (!userData || !userData.school_id) {
      return NextResponse.json({ error: 'School not found' }, { status: 404 });
    }

    // Check if user is principal or vice_principal
    if (userData.role !== 'principal' && userData.role !== 'assistant_principal') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const data = await getReferralOverview(userData.school_id);

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching leadership overview:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
