import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { newRole } = await request.json();

    if (!newRole) {
      return NextResponse.json({ error: 'newRole required' }, { status: 400 });
    }

    // Call database function to switch role
    const { data, error } = await supabase.rpc('switch_user_role', {
      p_user_id: user.id,
      p_new_role: newRole
    });

    if (error) {
      console.error('Error switching role:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ 
        error: 'Role not available for this user' 
      }, { status: 403 });
    }

    // Fetch updated user data
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('role, roles, active_role')
      .eq('id', user.id)
      .single();

    if (userError) {
      console.error('Error fetching updated user:', userError);
      return NextResponse.json({ error: userError.message }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true,
      activeRole: userData.active_role,
      roles: userData.roles
    });
  } catch (error) {

    console.error('Switch role error:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}
