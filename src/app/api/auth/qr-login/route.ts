import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { qrData } = body;
    
    if (!qrData || typeof qrData !== 'string') {
      return NextResponse.json({ error: 'Invalid QR data' }, { status: 400 });
    }
    
    // Parse QR format: TEACHER_LOGIN:{user_id}:{token}
    const parts = qrData.split(':');
    if (parts.length !== 3 || parts[0] !== 'TEACHER_LOGIN') {
      return NextResponse.json({ error: 'Invalid QR format' }, { status: 400 });
    }
    
    const [, userId, token] = parts;
    
    const supabase = await createClient();
    
    // Verify token exists and is active
    const { data: tokenData, error: tokenError } = await supabase
      .from('user_login_tokens')
      .select('user_id, school_id, is_active, expires_at')
      .eq('token', token)
      .eq('user_id', userId)
      .eq('is_active', true)
      .single();
    
    if (tokenError || !tokenData) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
    }
    
    // Check expiration
    if (tokenData.expires_at && new Date(tokenData.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Token expired' }, { status: 401 });
    }
    
    // Get user data
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, role, school_id, full_name_ar, is_active')
      .eq('id', userId)
      .single();
    
    if (userError || !userData || !userData.is_active) {
      return NextResponse.json({ error: 'User not found or inactive' }, { status: 401 });
    }
    
    // Update token usage
    const { error: updateError } = await supabase
      .from('user_login_tokens')
      .update({
        last_used_at: new Date().toISOString(),
        use_count: (tokenData as any).use_count + 1
      })
      .eq('token', token);
    
    if (updateError) {
      console.error('Token update error:', updateError);
    }
    
    // Create auth session using admin API
    const { data: sessionData, error: sessionError } = await supabase.auth.admin.createSession({
      user_id: userId,
    });
    
    if (sessionError || !sessionData) {
      console.error('Session creation error:', sessionError);
      return NextResponse.json({ error: 'Failed to create session' }, { status: 500 });
    }
    
    // Return session tokens for client to set
    return NextResponse.json({
      success: true,
      session: {
        access_token: sessionData.session.access_token,
        refresh_token: sessionData.session.refresh_token,
      },
      user: {
        id: userData.id,
        email: userData.email,
        role: userData.role,
        school_id: userData.school_id,
        full_name_ar: userData.full_name_ar
      },
      redirectUrl: '/dashboard'
    });
    
  } catch (error) {

    
    console.error('QR login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
