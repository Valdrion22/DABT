import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getAuthContext } from '@/lib/supabase/auth';
import { AlertTriangle, Calendar, Clock, User, BookOpen } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export const metadata: Metadata = {
  title: 'مخالفات تسجيل الحضور | نظام إدارة المدرسة',
  description: 'عرض مخالفات المعلمين في تسجيل حضور الطلاب',
};

export default async function AttendanceViolationsPage() {
  const authContext = await getAuthContext();

  if (!authContext) {
    redirect('/login');
  }

  // Only allow admin, principal, vice_principal, and attendance_officer
  const allowedRoles = ['admin', 'principal', 'vice_principal', 'attendance_officer'];
  const hasAccess = authContext.roles.some((role) => allowedRoles.includes(role));

  if (!hasAccess) {
    redirect('/dashboard');
  }

  const supabase = await createClient();

  // Fetch recent violations (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data: violations, error } = await supabase
    .from('teacher_attendance_violations')
    .select(`
      *,
      teacher:profiles!teacher_attendance_violations_teacher_profile_id_fkey(
        id,
        full_name_ar,
        full_name_en
      ),
      period:periods(
        id,
        name,
        period_number
      ),
      section:sections(
        id,
        name,
        class:classes(
          id,
          name,
          grade:grades(
            id,
            name
          )
        )
      )
    `)
    .eq('school_id', authContext.schoolId)
    .gte('attendance_date', thirtyDaysAgo.toISOString().split('T')[0])
    .order('detected_at', { ascending: false });

  if (error) {
    console.error('Error fetching violations:', error);
  }

  // Group violations by teacher
  type TeacherViolationData = {
    teacher: any;
    violations: any[];
  };

  const violationsByTeacher = (violations || []).reduce((acc, violation) => {
    const teacherId = violation.teacher_profile_id;
    if (!acc[teacherId]) {
      acc[teacherId] = {
        teacher: violation.teacher,
        violations: [],
      };
    }
    acc[teacherId].violations.push(violation);
    return acc;
  }, {} as Record<string, TeacherViolationData>);

  const teacherStats = (Object.entries(violationsByTeacher) as [string, TeacherViolationData][]).map(([teacherId, data]) => ({
    teacherId,
    teacherName: data.teacher?.full_name_ar || data.teacher?.full_name_en || 'معلم',
    totalViolations: data.violations.length,
    recentViolations: data.violations.filter((v) => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      return new Date(v.detected_at) >= sevenDaysAgo;
    }).length,
    violations: data.violations,
  })).sort((a, b) => b.totalViolations - a.totalViolations);

  return (
    <div className="container mx-auto p-6 max-w-7xl" dir="rtl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">مخالفات تسجيل الحضور</h1>
        <p className="text-muted-foreground">
          عرض المعلمين الذين لم يسجلوا حضور الطلاب خلال المهلة المحددة (10 دقائق)
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المخالفات</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{violations?.length || 0}</div>
            <p className="text-xs text-muted-foreground">آخر 30 يوم</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">معلمين مخالفين</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teacherStats.length}</div>
            <p className="text-xs text-muted-foreground">معلم</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">مخالفات هذا الأسبوع</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {teacherStats.reduce((sum, t) => sum + t.recentViolations, 0)}
            </div>
            <p className="text-xs text-muted-foreground">آخر 7 أيام</p>
          </CardContent>
        </Card>
      </div>

      {/* Violations by Teacher */}
      <div className="space-y-6">
        {teacherStats.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              لا توجد مخالفات في الفترة المحددة
            </CardContent>
          </Card>
        ) : (
          teacherStats.map((teacher) => (
            <Card key={teacher.teacherId}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">{teacher.teacherName}</CardTitle>
                    <CardDescription>
                      {teacher.totalViolations} مخالفة في آخر 30 يوم
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    {teacher.recentViolations >= 3 && (
                      <Badge variant="destructive">مخالفات متكررة</Badge>
                    )}
                    {teacher.recentViolations > 0 && (
                      <Badge variant="secondary">
                        {teacher.recentViolations} هذا الأسبوع
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {teacher.violations.map((violation: any) => (
                    <div
                      key={violation.id}
                      className="flex items-start gap-4 p-4 border rounded-lg bg-muted/50"
                    >
                      <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5" />
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            {format(new Date(violation.attendance_date), 'PPP', { locale: ar })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {violation.section?.class?.grade?.name} -{' '}
                            {violation.section?.class?.name} -{' '}
                            {violation.section?.name}
                          </span>
                          <span className="text-muted-foreground">•</span>
                          <span>{violation.period?.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>
                            تم الكشف:{' '}
                            {format(new Date(violation.detected_at), 'PPp', { locale: ar })}
                          </span>
                        </div>
                        {violation.notified_at && (
                          <div className="text-sm text-green-600">
                            ✓ تم إرسال إشعار للإدارة
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
