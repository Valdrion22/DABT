import { createClient, getUserSchoolId, getCurrentUser } from '@/lib/supabase/server';

export default async function BehaviorDebugPage() {
  const user = await getCurrentUser();
  const schoolId = await getUserSchoolId();
  const supabase = await createClient();

  // Test behavior incidents query
  const { data: incidents, error: incidentsError } = await supabase
    .from('behavior_incidents')
    .select('*')
    .limit(5);

  // Test students query
  const { data: students, error: studentsError } = await supabase
    .from('students')
    .select('*')
    .limit(5);

  // Test with school filter
  const { data: incidentsWithSchool, error: incidentsSchoolError } = schoolId
    ? await supabase
        .from('behavior_incidents')
        .select('*')
        .eq('school_id', schoolId)
        .limit(5)
    : { data: null, error: 'No school ID' };

  return (
    <div className="p-8 bg-white min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Behavior Page Debug Info</h1>

      <div className="space-y-6">
        {/* User Info */}
        <section className="border p-4 rounded">
          <h2 className="text-xl font-semibold mb-2">User Info</h2>
          <pre className="bg-gray-100 p-2 rounded text-sm overflow-auto">
            {JSON.stringify({ user: user?.email, schoolId }, null, 2)}
          </pre>
        </section>

        {/* Behavior Incidents (No Filter) */}
        <section className="border p-4 rounded">
          <h2 className="text-xl font-semibold mb-2">Behavior Incidents (No Filter)</h2>
          {incidentsError ? (
            <div className="text-red-600">Error: {incidentsError.message}</div>
          ) : (
            <div>
              <p className="mb-2">Count: {incidents?.length || 0}</p>
              <pre className="bg-gray-100 p-2 rounded text-sm overflow-auto max-h-64">
                {JSON.stringify(incidents, null, 2)}
              </pre>
            </div>
          )}
        </section>

        {/* Behavior Incidents (With School Filter) */}
        <section className="border p-4 rounded">
          <h2 className="text-xl font-semibold mb-2">Behavior Incidents (With School Filter)</h2>
          {typeof incidentsSchoolError === 'string' ? (
            <div className="text-orange-600">Warning: {incidentsSchoolError}</div>
          ) : incidentsSchoolError ? (
            <div className="text-red-600">Error: {incidentsSchoolError.message}</div>
          ) : (
            <div>
              <p className="mb-2">Count: {incidentsWithSchool?.length || 0}</p>
              <pre className="bg-gray-100 p-2 rounded text-sm overflow-auto max-h-64">
                {JSON.stringify(incidentsWithSchool, null, 2)}
              </pre>
            </div>
          )}
        </section>

        {/* Students */}
        <section className="border p-4 rounded">
          <h2 className="text-xl font-semibold mb-2">Students</h2>
          {studentsError ? (
            <div className="text-red-600">Error: {studentsError.message}</div>
          ) : (
            <div>
              <p className="mb-2">Count: {students?.length || 0}</p>
              <pre className="bg-gray-100 p-2 rounded text-sm overflow-auto max-h-64">
                {JSON.stringify(students, null, 2)}
              </pre>
            </div>
          )}
        </section>

        {/* Recommendations */}
        <section className="border p-4 rounded bg-blue-50">
          <h2 className="text-xl font-semibold mb-2">Recommendations</h2>
          <ul className="list-disc list-inside space-y-2">
            {!user && <li className="text-red-600">❌ No user authenticated - please log in</li>}
            {!schoolId && <li className="text-orange-600">⚠️ No school ID found - check users table</li>}
            {incidentsError && <li className="text-red-600">❌ Cannot query behavior_incidents - check RLS policies</li>}
            {!incidents?.length && !incidentsError && (
              <li className="text-blue-600">ℹ️ No behavior incidents in database - create some test data</li>
            )}
            {!students?.length && !studentsError && (
              <li className="text-blue-600">ℹ️ No students in database - create some test data</li>
            )}
            {user && schoolId && !incidentsError && !studentsError && (
              <li className="text-green-600">✅ Everything looks good! The behavior page should work.</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
