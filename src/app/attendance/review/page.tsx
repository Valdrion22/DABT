/**
 * Attendance Review Page
 * Period-level attendance grid for teachers and attendance officers
 */

import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { PeriodGridView } from '@/components/attendance/period-grid-view';
import { Calendar, Users, BookOpen } from 'lucide-react';

interface PageProps {
  searchParams: Promise<{
    date?: string;
    grade?: string;
    section?: string;
  }>;
}

async function AttendanceReviewContent({ searchParams }: PageProps) {
  const supabase = await createClient();
  
  // 1. Auth check
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    redirect('/login');
  }
  
  // 2. Get user data
  const { data: userData } = await supabase
    .from('profiles')
    .select('school_id, role:active_role, full_name_ar, full_name_en')
    .eq('auth_user_id', user.id)
    .single();
  
  if (!userData?.school_id) {
    return (
      <div className="p-6 text-center">
        <p className="text-rose-600">لم يتم العثور على بيانات المدرسة</p>
      </div>
    );
  }
  
  // 3. Check permissions
  const allowedRoles = ['teacher', 'attendance_officer', 'admin', 'principal', 'vice_principal'];
  if (!allowedRoles.includes(userData.role)) {
    return (
      <div className="p-6 text-center">
        <p className="text-rose-600">ليس لديك صلاحية لمراجعة الحضور</p>
      </div>
    );
  }
  
  const params = await searchParams;
  const date = params.date || new Date().toISOString().split('T')[0];
  const grade = params.grade;
  const section = params.section;
  
  // 4. If no grade/section selected, show selector
  if (!grade || !section) {
    // Get available classes
    const { data: classes } = await supabase
      .from('students')
      .select('grade, section')
      .eq('school_id', userData.school_id)
      .eq('is_active', true);
    
    const uniqueClasses = Array.from(
      new Set(classes?.map(c => `${c.grade}-${c.section}`))
    ).map(key => {
      const [g, s] = key.split('-');
      return { grade: g, section: s };
    });
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h1 className="text-3xl font-bold text-gray-900 text-right mb-6">
              مراجعة الحضور
            </h1>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 text-right mb-2">
                التاريخ
              </label>
              <input
                type="date"
                defaultValue={date}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-right"
                onChange={(e) => {
                  const url = new URL(window.location.href);
                  url.searchParams.set('date', e.target.value);
                  window.location.href = url.toString();
                }}
              />
            </div>
            
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 text-right mb-4">
                اختر الصف والشعبة
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {uniqueClasses.map((cls) => (
                  <a
                    key={`${cls.grade}-${cls.section}`}
                    href={`/attendance/review?date=${date}&grade=${cls.grade}&section=${cls.section}`}
                    className="block p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-center"
                  >
                    <div className="text-xl font-bold text-gray-900">
                      {cls.grade} - {cls.section}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // 5. Fetch period grid data
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/attendance/period-grid?date=${date}&grade=${grade}&section=${section}&schoolId=${userData.school_id}`,
    {
      headers: {
        Cookie: `sb-access-token=${(await supabase.auth.getSession()).data.session?.access_token}`,
      },
    }
  );
  
  if (!response.ok) {
    return (
      <div className="p-6 text-center">
        <p className="text-rose-600">فشل تحميل بيانات الحضور</p>
      </div>
    );
  }
  
  const gridData = await response.json();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <a
              href="/attendance/review"
              className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              ← تغيير الصف
            </a>
            <h1 className="text-3xl font-bold text-gray-900">
              مراجعة الحضور
            </h1>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-right">
            <div className="flex items-center justify-end gap-3">
              <div>
                <div className="text-sm text-gray-600">التاريخ</div>
                <div className="font-semibold text-gray-900">{date}</div>
              </div>
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
            
            <div className="flex items-center justify-end gap-3">
              <div>
                <div className="text-sm text-gray-600">الصف</div>
                <div className="font-semibold text-gray-900">{grade} - {section}</div>
              </div>
              <Users className="w-8 h-8 text-purple-600" />
            </div>
            
            <div className="flex items-center justify-end gap-3">
              <div>
                <div className="text-sm text-gray-600">المراجع</div>
                <div className="font-semibold text-gray-900">{userData.full_name_ar || userData.full_name_en}</div>
              </div>
              <BookOpen className="w-8 h-8 text-emerald-600" />
            </div>
          </div>
        </div>
        
        {/* Grid */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <PeriodGridView
            data={gridData.data.students}
            date={date}
            grade={grade}
            section={section}
            schoolId={userData.school_id}
          />
        </div>
      </div>
    </div>
  );
}

export default function AttendanceReviewPage(props: PageProps) {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    }>
      <AttendanceReviewContent {...props} />
    </Suspense>
  );
}
