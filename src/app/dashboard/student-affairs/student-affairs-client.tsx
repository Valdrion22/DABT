'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/contexts/auth-context';
import { useTranslation } from '@/lib/i18n';
import {
  QrCode,
  Printer,
  Users,
  User,
  GraduationCap,
  Download,
  Search,
  Filter,
  TrendingUp,
  Calendar,
  Shield,
  FileText,
  Grid3x3,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function StudentAffairsDashboard() {
  const { session } = useAuth();
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedMode, setSelectedMode] = useState<'all' | 'student' | 'class' | null>(null);

  const supabase = createClient();
  const schoolId = session?.schoolId;

  // OPTIMIZED: Single query for all stats - cached for 5 minutes
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['student-affairs-stats', schoolId],
    queryFn: async () => {
      if (!schoolId) return null;

      // Single query with count
      const { count: totalStudents } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('school_id', schoolId)
        .eq('is_active', true);

      // Get grade distribution in one query
      const { data: gradeData } = await supabase
        .from('students')
        .select('grade')
        .eq('school_id', schoolId)
        .eq('is_active', true);

      const gradeDistribution = gradeData?.reduce((acc: any, s: any) => {
        acc[s.grade] = (acc[s.grade] || 0) + 1;
        return acc;
      }, {});

      return {
        totalStudents: totalStudents || 0,
        gradeDistribution: gradeDistribution || {},
        totalGrades: Object.keys(gradeDistribution || {}).length,
      };
    },
    enabled: !!schoolId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // OPTIMIZED: Grades list - cached for 10 minutes (rarely changes)
  const { data: grades } = useQuery({
    queryKey: ['student-affairs-grades', schoolId],
    queryFn: async () => {
      if (!schoolId) return [];

      const { data } = await supabase
        .from('students')
        .select('grade, section')
        .eq('school_id', schoolId)
        .eq('is_active', true)
        .order('grade')
        .order('section');

      // Group by grade
      const gradeMap = new Map<number, Set<string>>();
      data?.forEach((s: any) => {
        if (!gradeMap.has(s.grade)) {
          gradeMap.set(s.grade, new Set());
        }
        gradeMap.get(s.grade)?.add(s.section);
      });

      return Array.from(gradeMap.entries()).map(([grade, sections]) => ({
        grade,
        sections: Array.from(sections).sort(),
        studentCount: stats?.gradeDistribution?.[grade] || 0,
      }));
    },
    enabled: !!schoolId && !!stats,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 20 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const printOptions = [
    {
      id: 'all',
      icon: Users,
      title: isRTL ? 'طباعة جميع الطلاب' : 'Print All Students',
      description: isRTL ? 'طباعة رموز QR لجميع طلاب المدرسة' : 'Print QR codes for all school students',
      count: stats?.totalStudents || 0,
      color: '#7C3AED',
      bgColor: '#F3E8FF',
    },
    {
      id: 'student',
      icon: User,
      title: isRTL ? 'طباعة طالب محدد' : 'Print Specific Student',
      description: isRTL ? 'بحث وطباعة رمز QR لطالب واحد' : 'Search and print QR code for one student',
      count: null,
      color: '#3B82F6',
      bgColor: '#DBEAFE',
    },
    {
      id: 'class',
      icon: GraduationCap,
      title: isRTL ? 'طباعة صف/مجموعة' : 'Print Class/Group',
      description: isRTL ? 'طباعة رموز QR لصف أو مجموعة محددة' : 'Print QR codes for specific class or group',
      count: stats?.totalGrades || 0,
      color: '#10B981',
      bgColor: '#D1FAE5',
    },
  ];

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/20" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-[1800px] p-4 md:p-6 lg:p-8 space-y-6">
        
        {/* Hero Header */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-700 shadow-2xl shadow-purple-500/20">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl animate-pulse" />
          </div>

          <div className="relative z-10 p-8 md:p-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-lg">
                  <QrCode className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-white/80 text-sm font-semibold uppercase tracking-wider">
                    {isRTL ? 'شؤون الطلاب' : 'Student Affairs'}
                  </p>
                  <h1 className="text-white text-3xl md:text-5xl font-bold tracking-tight">
                    {isRTL ? 'طباعة رموز QR' : 'QR Code Printing'}
                  </h1>
                </div>
              </div>

              {/* Live Clock */}
              <div className="hidden md:flex flex-col items-end gap-1">
                <div className="text-3xl font-black text-white tabular-nums tracking-tight" style={{ fontFamily: 'SF Mono, Monaco, monospace' }}>
                  {currentTime.toLocaleTimeString(isRTL ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                </div>
                <div className="text-sm text-white/70 font-medium">
                  {currentTime.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>

            <p className="text-white/90 text-lg mb-8 max-w-2xl">
              {isRTL 
                ? 'طباعة بطاقات QR للطلاب - جميع الطلاب، طالب محدد، أو حسب الصف والشعبة.'
                : 'Print student QR cards - all students, specific student, or by grade and section.'}
            </p>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">
                    {isRTL ? 'إجمالي الطلاب' : 'Total Students'}
                  </div>
                </div>
                <div className="text-white text-3xl font-bold">
                  {statsLoading ? '...' : stats?.totalStudents || 0}
                </div>
                <div className="text-white/60 text-xs mt-1">{isRTL ? 'طالب نشط' : 'active students'}</div>
              </div>

              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <GraduationCap className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">
                    {isRTL ? 'الصفوف' : 'Grades'}
                  </div>
                </div>
                <div className="text-white text-3xl font-bold">
                  {statsLoading ? '...' : stats?.totalGrades || 0}
                </div>
                <div className="text-white/60 text-xs mt-1">{isRTL ? 'صف دراسي' : 'grade levels'}</div>
              </div>

              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <Printer className="w-4 h-4 text-white/70" />
                  <div className="text-white/70 text-xs font-semibold uppercase tracking-wider">
                    {isRTL ? 'جاهز للطباعة' : 'Ready to Print'}
                  </div>
                </div>
                <div className="text-white text-3xl font-bold">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="text-white/60 text-xs mt-1">{isRTL ? 'النظام جاهز' : 'system ready'}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Under Development Notice */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-[24px] p-6 shadow-sm"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h3 className="font-bold text-amber-900 mb-2 text-lg">
                {isRTL ? 'قيد التطوير' : 'Under Development'}
              </h3>
              <p className="text-sm text-amber-800 leading-relaxed">
                {isRTL
                  ? 'ميزات طباعة رموز QR قيد التطوير حالياً. البنية التحتية جاهزة، وسيتم إضافة الوظائف الكاملة قريباً.'
                  : 'QR code printing features are currently under development. Infrastructure is ready, full functionality will be added soon.'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Print Options Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {printOptions.map((option, index) => (
            <motion.button
              key={option.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setSelectedMode(option.id as any)}
              disabled
              className="group relative overflow-hidden bg-white border-2 border-slate-200 rounded-[24px] p-6 text-left transition-all duration-300 opacity-50 cursor-not-allowed hover:border-slate-300"
            >
              <div className="flex flex-col h-full">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-14 h-14 rounded-[18px] flex items-center justify-center shadow-lg"
                    style={{ backgroundColor: option.bgColor }}
                  >
                    <option.icon className="w-7 h-7" style={{ color: option.color }} strokeWidth={2.5} />
                  </div>
                  {option.count !== null && (
                    <div className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">
                      {option.count}
                    </div>
                  )}
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2">{option.title}</h3>
                <p className="text-sm text-slate-600 mb-4 flex-1">{option.description}</p>
                
                <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                  <div className="w-2 h-2 rounded-full bg-slate-300 animate-pulse" />
                  {isRTL ? 'قريباً' : 'Coming Soon'}
                </div>
              </div>
            </motion.button>
          ))}
        </section>

        {/* Grade Distribution Preview */}
        {grades && grades.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-[24px] bg-white border-2 border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-6 border-b-2 border-slate-200 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <Grid3x3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {isRTL ? 'توزيع الطلاب حسب الصف' : 'Student Distribution by Grade'}
                  </h2>
                  <p className="text-sm text-slate-600">{isRTL ? 'نظرة عامة على الصفوف' : 'Overview of grade levels'}</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {grades.map((grade: any, index: number) => (
                  <motion.div
                    key={grade.grade}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200 hover:border-purple-300 transition-all duration-300"
                  >
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600 mb-1">
                        {isRTL ? `${grade.grade}` : `G${grade.grade}`}
                      </div>
                      <div className="text-xs text-slate-500 font-semibold mb-2">
                        {grade.sections.length} {isRTL ? 'شعبة' : 'sections'}
                      </div>
                      <div className="text-2xl font-bold text-slate-900">
                        {grade.studentCount}
                      </div>
                      <div className="text-xs text-slate-600">{isRTL ? 'طالب' : 'students'}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.section>
        )}

        {/* Features List */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="rounded-[24px] bg-white border-2 border-slate-200 p-6 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {isRTL ? 'الميزات القادمة' : 'Upcoming Features'}
              </h3>
              <p className="text-sm text-slate-600">{isRTL ? 'ما سيتم إضافته' : 'What will be added'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { icon: Users, text: isRTL ? 'طباعة رموز QR لجميع الطلاب دفعة واحدة' : 'Batch print QR codes for all students' },
              { icon: Search, text: isRTL ? 'بحث وطباعة لطالب محدد بالاسم أو الرقم' : 'Search and print for specific student by name or ID' },
              { icon: Filter, text: isRTL ? 'تصفية وطباعة حسب الصف أو الشعبة' : 'Filter and print by grade or section' },
              { icon: Grid3x3, text: isRTL ? 'تخصيص تصميم البطاقات والتخطيط' : 'Customize card design and layout' },
              { icon: Download, text: isRTL ? 'تصدير ملف PDF جاهز للطباعة' : 'Export print-ready PDF file' },
              { icon: Printer, text: isRTL ? 'طباعة مباشرة من المتصفح' : 'Direct browser printing' },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.05 }}
                className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-5 h-5 text-purple-600" />
                </div>
                <p className="text-sm font-semibold text-slate-700">{feature.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
