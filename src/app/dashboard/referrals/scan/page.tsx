/**
 * Referral Arrival Scanner Page
 * 
 * Allows Student Affairs and Leadership to scan student arrivals
 * for administrative referrals
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ArrivalScanner } from '@/features/referrals/components/arrival-scanner';

export default async function ReferralScanPage() {
  const supabase = await createClient();
  
  // Get authenticated user
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/login');
  }
  
  // Get user data
  const { data: userData } = await supabase
    .from('users')
    .select('school_id, role')
    .eq('id', user.id)
    .single();
  
  if (!userData) {
    redirect('/login');
  }
  
  // Check authorization
  const allowedRoles = ['principal', 'assistant_principal', 'student_affairs'];
  if (!allowedRoles.includes(userData.role)) {
    redirect('/dashboard');
  }
  
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <ArrivalScanner
        schoolId={userData.school_id}
        scannedBy={user.id}
      />
    </div>
  );
}
