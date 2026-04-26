/**
 * Schools API Route
 * 
 * Returns list of active schools for registration
 */

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Use service role for public school list (no auth required)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

export async function GET() {
  try {
    const { data: schools, error } = await supabaseAdmin
      .from('schools')
      .select('id, name_ar, name_en, logo_url')
      .eq('is_active', true)
      .order('name_ar');

    if (error) {
      console.error('Schools fetch error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch schools' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      schools: schools || []
    });

  } catch (error) {
    console.error('Schools API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
