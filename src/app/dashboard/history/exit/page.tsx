import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function ExitHistoryData() {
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

  // Fetch exit requests using new schema
  const { data: exits } = await supabase
    .from('exit_requests')
    .select(`
      *,
      students!inner (
        id,
        full_name_en,
        full_name_ar,
        student_number,
        grades(name),
        classes(name),
        sections(name)
      ),
      exit_destinations (
        id,
        name_en,
        name_ar
      )
    `)
    .eq('school_id', schoolId)
    .order('requested_at', { ascending: false });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-green-600 bg-green-50';
      case 'returned':
        return 'text-blue-600 bg-blue-50';
      case 'overdue':
        return 'text-red-600 bg-red-50';
      case 'cancelled':
        return 'text-gray-600 bg-gray-50';
      default:
        return 'text-orange-600 bg-orange-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <Clock className="w-4 h-4" />;
      case 'returned':
        return <CheckCircle className="w-4 h-4" />;
      case 'overdue':
        return <AlertTriangle className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Exit Request History</h1>
      
      {(exits || []).length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No exit requests found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {(exits || []).map((exit: any) => (
            <div
              key={exit.id}
              className="bg-white rounded-lg shadow p-6 border border-gray-200"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">
                    {exit.students?.full_name_en || exit.students?.full_name_ar}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {exit.students?.grades?.name} - {exit.students?.classes?.name}/{exit.students?.sections?.name}
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 ${getStatusColor(exit.status)}`}>
                  {getStatusIcon(exit.status)}
                  {exit.status.charAt(0).toUpperCase() + exit.status.slice(1)}
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Destination:</span>
                  <span className="font-medium">
                    {exit.exit_destinations?.name_en || exit.exit_destinations?.name_ar}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Requested:</span>
                  <span className="font-medium">
                    {new Date(String(exit.requested_at)).toLocaleString()}
                  </span>
                </div>
                
                {exit.expected_return_at && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">Expected Return:</span>
                    <span className="font-medium">
                      {new Date(String(exit.expected_return_at)).toLocaleString()}
                    </span>
                  </div>
                )}
                
                {exit.returned_at && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">Returned:</span>
                    <span className="font-medium text-green-600">
                      {new Date(String(exit.returned_at)).toLocaleString()}
                    </span>
                  </div>
                )}
                
                {exit.reason && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <span className="text-gray-600">Reason:</span>
                    <p className="mt-1 text-gray-800">{exit.reason}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ExitHistoryLoading() {
  return (
    <div className="p-6">
      <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-6" />
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="h-6 w-32 bg-gray-200 rounded animate-pulse mb-2" />
            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse mb-4" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ExitHistoryPage() {
  return (
    <Suspense fallback={<ExitHistoryLoading />}>
      <ExitHistoryData />
    </Suspense>
  );
}
