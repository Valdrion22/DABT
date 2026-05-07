import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AttendanceHistoryLoading from './loading';

export const dynamic = 'force-dynamic';

async function AttendanceHistoryData() {
  // Check authentication first
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  
  if (authError || !user) {
    redirect('/auth/login');
  }

  // Get user's school ID from profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('school_id')
    .eq('auth_user_id', user.id)
    .single();

  if (!profile?.school_id) {
    redirect('/auth/login');
  }

  const schoolId = profile.school_id;
  const today = new Date().toISOString().split('T')[0];

  // Fetch today's attendance sessions using new schema
  const { data: sessions } = await supabase
    .from('attendance_sessions')
    .select('*')
    .eq('school_id', schoolId)
    .gte('started_at', `${today}T00:00:00`)
    .lte('started_at', `${today}T23:59:59`)
    .order('started_at', { ascending: false });

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Attendance History</h1>
      
      {(sessions || []).length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No attendance sessions found for today</p>
        </div>
      ) : (
        <div className="space-y-4">
          {(sessions || []).map((session) => (
            <div
              key={session.id}
              className="bg-white rounded-lg shadow p-6 border border-gray-200"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">
                    {session.grade && session.section
                      ? `Grade ${session.grade}-${session.section}`
                      : 'Attendance Session'}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {session.subject && `${session.subject} • `}
                    {new Date(String(session.started_at)).toLocaleTimeString()}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-purple-600">
                    {session.unique_students || 0}
                  </div>
                  <p className="text-xs text-gray-500">Students Scanned</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Total Scans:</span>
                  <span className="ml-2 font-semibold text-green-600">
                    {session.total_scans || 0}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Unique Students:</span>
                  <span className="ml-2 font-semibold text-purple-600">
                    {session.unique_students || 0}
                  </span>
                </div>
              </div>
              
              {session.status === 'completed' && session.ended_at && (
                <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
                  Completed at {new Date(String(session.ended_at)).toLocaleTimeString()}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AttendanceHistoryPage() {
  return (
    <Suspense fallback={<AttendanceHistoryLoading />}>
      <AttendanceHistoryData />
    </Suspense>
  );
}
