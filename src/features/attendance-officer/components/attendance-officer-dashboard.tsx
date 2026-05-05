'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@/lib/i18n-stub';
import { useDebounce } from '@/hooks/use-debounce';
import {
  Users,
  AlertTriangle,
  CheckCircle2,
  UserCheck,
  BookOpen,
  BarChart3,
  Search,
  ChevronRight,
  Copy,
  XCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AttendanceOfficerDashboardProps {
  schoolId: string;
  userName: string;
  initialStats: any;
  teacherScans: any;
  gradeRates: any;
}

export function AttendanceOfficerDashboard({ 
  schoolId,
  userName,
  initialStats,
  teacherScans: serverTeacherScans,
  gradeRates: serverGradeRates,
}: AttendanceOfficerDashboardProps) {
  const { t, language } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);
  const today = new Date().toISOString().split('T')[0];
  
  // Use server-provided data
  const teacherScans = serverTeacherScans?.sessions || [];
  const missingClasses = serverTeacherScans?.missingClasses || [];
  const gradeRates = serverGradeRates || [];
  
  // Search students (debounced, only when query >= 2 chars)
  const { data: searchResponse, isLoading: searchLoading } = useQuery({
    queryKey: ['student-search', debouncedSearch, schoolId],
    queryFn: async () => {
      const response = await fetch(`/api/attendance-officer/search?q=${encodeURIComponent(debouncedSearch)}&schoolId=${schoolId}`);
      if (!response.ok) throw new Error('Search failed');
      return response.json();
    },
    enabled: debouncedSearch.length >= 2,
    staleTime: 2 * 60 * 1000,
  });
  
  const searchResults = searchResponse?.data || [];
  
  // Section period view - only fetch when user selects grade/section
  const { data: studentPeriods = [], isLoading: loadingPeriods } = useQuery({
    queryKey: ['student-periods', schoolId, selectedGrade, selectedSection, today],
    queryFn: async () => {
      if (!selectedGrade || !selectedSection) return [];
      
      const response = await fetch(
        `/api/attendance-officer/section-periods?schoolId=${schoolId}&grade=${selectedGrade}&section=${selectedSection}&date=${today}`
      );
      if (!response.ok) throw new Error('Failed to fetch periods');
      const result = await response.json();
      return result.data || [];
    },
    enabled: !!schoolId && !!selectedGrade && !!selectedSection && activeTab === 'sections',
    staleTime: 5 * 60 * 1000,
  });
  
  const stats = {
    totalTeachers: teacherScans?.length || 0,
    scannedClasses: teacherScans?.length || initialStats?.summaries?.length || 0,
    missingClasses: missingClasses?.length || 0,
    avgAttendanceRate: gradeRates?.length > 0 
      ? Math.round(gradeRates.reduce((sum: number, g: any) => sum + g.rate, 0) / gradeRates.length)
      : 0
  };
  
  const metrics = [
    {
      label: language === 'ar' ? 'المعلمون الذين سجلوا' : 'Teachers Scanned',
      value: stats.totalTeachers,
      icon: UserCheck,
      color: '#10b981',
      bgColor: '#d1fae5',
    },
    {
      label: language === 'ar' ? 'الفصول المسجلة' : 'Classes Scanned',
      value: stats.scannedClasses,
      icon: CheckCircle2,
      color: '#3b82f6',
      bgColor: '#dbeafe',
    },
    {
      label: language === 'ar' ? 'الفصول المفقودة' : 'Missing Classes',
      value: stats.missingClasses,
      icon: AlertTriangle,
      color: '#ef4444',
      bgColor: '#fee2e2',
    },
    {
      label: language === 'ar' ? 'متوسط الحضور' : 'Avg Attendance',
      value: `${Math.round(stats.avgAttendanceRate)}%`,
      icon: BarChart3,
      color: '#8b5cf6',
      bgColor: '#ede9fe',
    },
  ];
  
  const tabs = [
    { id: 'overview', label: language === 'ar' ? 'نظرة عامة' : 'Overview', icon: BarChart3 },
    { id: 'teachers', label: language === 'ar' ? 'المعلمون' : 'Teachers', icon: UserCheck },
    { id: 'missing', label: language === 'ar' ? 'الفصول المفقودة' : 'Missing Classes', icon: AlertTriangle },
    { id: 'grades', label: language === 'ar' ? 'حسب الصف' : 'By Grade', icon: BookOpen },
    { id: 'sections', label: language === 'ar' ? 'حسب الشعبة' : 'By Section', icon: Users },
  ];
  
  return (
    <div className="w-full space-y-8 max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/10">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-8 rounded-3xl shadow-xl border-2 border-slate-200/50 backdrop-blur-sm relative overflow-hidden"
      >
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-gradient-to-br from-indigo-100/40 to-purple-100/40 rounded-full blur-3xl" />
        <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-gradient-to-br from-blue-100/40 to-cyan-100/40 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {language === 'ar' ? `${userName} - مسؤول الحضور` : `${userName} - Attendance Officer`}
            </h1>
          </div>
          <p className="text-slate-600 font-medium">
            {language === 'ar' 
              ? 'مراقبة تسجيل المعلمين، إدارة الفصول المفقودة، عرض حسب الصف والشعبة' 
              : 'Monitor teacher scanning, manage missing classes, view by grade and section'}
          </p>
        </div>
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder={language === 'ar' ? 'بحث عن طالب...' : 'Search student...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 pr-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all w-72 bg-white/80 backdrop-blur-sm font-medium"
            />
            {searchLoading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
        </div>
      </motion.div>
      

      
      {/* Metrics */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.05 }}
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-white rounded-3xl p-6 shadow-lg border-2 border-slate-200/50 relative overflow-hidden group hover:shadow-2xl transition-all cursor-pointer"
          >
            <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-10 group-hover:scale-150 group-hover:opacity-20 transition-all duration-500" style={{ backgroundColor: metric.color }}></div>
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-slate-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300"
                style={{ backgroundColor: metric.bgColor }}
              >
                <metric.icon className="w-7 h-7" style={{ color: metric.color }} />
              </div>
            </div>
            
            <div className="relative z-10">
              <p className="text-4xl font-extrabold text-slate-900 mb-2 group-hover:scale-105 transition-transform">{metric.value}</p>
              <p className="text-sm font-semibold text-slate-600">{metric.label}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
      
      {/* Tabs */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex overflow-x-auto pb-2 scrollbar-hide space-x-2 bg-white p-2 rounded-3xl shadow-lg border-2 border-slate-200/50"
      >
        {tabs.map((tab, index) => (
          <motion.button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all whitespace-nowrap relative overflow-hidden ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-2 border-transparent hover:border-slate-200'
            }`}
          >
            {activeTab === tab.id && (
              <motion.div
                layoutId="activeTab"
                className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              />
            )}
            <tab.icon className="w-5 h-5 relative z-10" />
            <span className="relative z-10">{tab.label}</span>
          </motion.button>
        ))}
      </motion.div>

      <AnimatePresence mode="wait">
        {/* TAB: OVERVIEW */}
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Teacher Scans */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-3xl p-6 shadow-lg border-2 border-slate-200/50 hover:shadow-xl transition-all"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {language === 'ar' ? 'آخر عمليات المسح' : 'Recent Scans'}
                  </h2>
                </div>
                <div className="space-y-3">
                  {teacherScans?.slice(0, 5).map((session: any, index: number) => (
                    <motion.div 
                      key={session.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + index * 0.05 }}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-slate-100/50 rounded-2xl hover:from-emerald-50 hover:to-emerald-100/50 transition-all border border-slate-200 hover:border-emerald-200"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white border-2 border-slate-200 flex items-center justify-center">
                          <UserCheck className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">
                            {language === 'ar' ? session.teachers?.full_name_ar : session.teachers?.full_name_en || session.teachers?.full_name_ar}
                          </p>
                          <p className="text-sm text-slate-600 font-medium">
                            Grade {session.classes?.grade} - {session.classes?.section} • {session.unique_students} students
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-slate-500 font-semibold px-3 py-1 bg-white rounded-lg border border-slate-200">
                        {new Date(session.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
              
              {/* Missing Classes Alert */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-rose-500 via-rose-600 to-pink-600 rounded-3xl p-8 shadow-2xl text-white relative overflow-hidden"
              >
                <div className="absolute -right-12 -top-12 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
                <div className="absolute -left-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                      <AlertTriangle className="w-7 h-7" />
                    </div>
                    <h2 className="text-2xl font-bold">
                      {language === 'ar' ? 'فصول بدون حضور' : 'Classes Without Attendance'}
                    </h2>
                  </div>
                  
                  <p className="text-5xl font-extrabold mb-2">{missingClasses?.length || 0}</p>
                  <p className="text-white/90 font-medium mb-6">
                    {language === 'ar' ? 'فصل يحتاج إلى متابعة' : 'Classes need attention'}
                  </p>
                  
                  <button 
                    onClick={() => setActiveTab('missing')}
                    className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm border-2 border-white/30 rounded-2xl p-4 flex items-center justify-between transition-all group"
                  >
                    <span className="font-bold text-lg">{language === 'ar' ? 'عرض التفاصيل' : 'View Details'}</span>
                    <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* TAB: TEACHERS */}
        {activeTab === 'teachers' && (
          <motion.div
            key="teachers"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl p-8 shadow-lg border-2 border-slate-200/50"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <UserCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {language === 'ar' ? 'المعلمون الذين سجلوا الحضور اليوم' : 'Teachers Who Scanned Attendance Today'}
                </h2>
                <p className="text-sm text-slate-600 font-medium">
                  {teacherScans?.length || 0} {language === 'ar' ? 'معلم' : 'teachers'}
                </p>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-slate-600 text-sm">
                    <th className="py-4 px-4 font-bold">{language === 'ar' ? 'المعلم' : 'Teacher'}</th>
                    <th className="py-4 px-4 font-bold">{language === 'ar' ? 'الفصل' : 'Class'}</th>
                    <th className="py-4 px-4 font-bold">{language === 'ar' ? 'الطلاب' : 'Students'}</th>
                    <th className="py-4 px-4 font-bold">{language === 'ar' ? 'الوقت' : 'Time'}</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {teacherScans?.map((session: any, index: number) => (
                    <motion.tr 
                      key={session.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-slate-100 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all"
                    >
                      <td className="py-4 px-4 font-bold text-slate-900">
                        {language === 'ar' ? session.teachers?.full_name_ar : session.teachers?.full_name_en || session.teachers?.full_name_ar}
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-3 py-1 bg-slate-100 rounded-lg font-semibold text-slate-700">
                          Grade {session.classes?.grade} - {session.classes?.section}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg font-bold">
                          {session.unique_students}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-500 font-medium">
                        {new Date(session.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* TAB: MISSING CLASSES */}
        {activeTab === 'missing' && (
          <motion.div
            key="missing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl p-8 shadow-lg border-2 border-slate-200/50"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg">
                  <XCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {language === 'ar' ? 'الفصول بدون حضور' : 'Classes Without Attendance'}
                  </h2>
                  <p className="text-slate-600 text-sm font-medium mt-1">
                    {language === 'ar' ? 'فصول لم يتم تسجيل الحضور لها اليوم' : 'Classes that haven\'t had attendance taken today'}
                  </p>
                </div>
              </div>
              <div className="px-4 py-2 bg-rose-100 text-rose-700 rounded-xl font-bold text-lg">
                {missingClasses?.length || 0}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {missingClasses?.map((cls: any, index: number) => (
                <motion.div 
                  key={cls.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-2 border-rose-200 rounded-2xl p-6 bg-gradient-to-br from-rose-50 to-pink-50 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-slate-900 text-xl mb-1">
                        Grade {cls.grade} - {cls.section}
                      </h3>
                      <p className="text-sm text-slate-700 font-medium">
                        {language === 'ar' ? cls.teachers?.full_name_ar : cls.teachers?.full_name_en || cls.teachers?.full_name_ar}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-rose-200 flex items-center justify-center">
                      <XCircle className="w-5 h-5 text-rose-600" />
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mt-4">
                    <button 
                      onClick={async () => {
                        if (!confirm(language === 'ar' 
                          ? `هل تريد تسجيل جميع طلاب الصف ${cls.grade} - ${cls.section} كغائبين؟`
                          : `Mark all students in Grade ${cls.grade} - ${cls.section} as absent?`
                        )) return;
                        
                        try {
                          const response = await fetch('/api/attendance-officer/mark-all-absent', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              classId: cls.id,
                              date: today,
                            }),
                          });
                          
                          if (!response.ok) throw new Error('Failed to mark absent');
                          
                          alert(language === 'ar' ? 'تم التسجيل بنجاح' : 'Marked successfully');
                          window.location.reload();
                        } catch (error) {
                          alert(language === 'ar' ? 'فشل التسجيل' : 'Failed to mark');
                        }
                      }}
                      className="flex-1 py-3 bg-white hover:bg-slate-50 text-slate-800 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 border-2 border-slate-200 hover:border-slate-300 shadow-sm"
                    >
                      <XCircle className="w-4 h-4" />
                      {language === 'ar' ? 'الكل غائب' : 'All Absent'}
                    </button>
                    <button 
                      onClick={() => {
                        const text = `Grade ${cls.grade} - ${cls.section}\nTeacher: ${
                          language === 'ar' ? cls.teachers?.full_name_ar : cls.teachers?.full_name_en || cls.teachers?.full_name_ar
                        }`;
                        navigator.clipboard.writeText(text);
                        alert(language === 'ar' ? 'تم النسخ' : 'Copied');
                      }}
                      className="flex-1 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-md"
                    >
                      <Copy className="w-4 h-4" />
                      {language === 'ar' ? 'نسخ' : 'Copy'}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB: BY GRADE */}
        {activeTab === 'grades' && (
          <motion.div
            key="grades"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl p-8 shadow-lg border-2 border-slate-200/50"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {language === 'ar' ? 'معدل الحضور حسب الصف' : 'Attendance Rate by Grade'}
                </h2>
                <p className="text-sm text-slate-600 font-medium">
                  {language === 'ar' ? 'نظرة عامة على جميع الصفوف' : 'Overview of all grades'}
                </p>
              </div>
            </div>
            
            <div className="space-y-4">
              {gradeRates?.map((grade: any, index: number) => (
                <motion.div 
                  key={grade.grade}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-2 border-slate-200 rounded-2xl p-6 hover:shadow-lg transition-all bg-gradient-to-r from-white to-slate-50"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                        <span className="text-white font-bold text-lg">{grade.grade}</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-xl">
                          {language === 'ar' ? `الصف ${grade.grade}` : `Grade ${grade.grade}`}
                        </h3>
                        <p className="text-sm text-slate-600 font-medium">
                          {grade.present} / {grade.total} {language === 'ar' ? 'حاضر' : 'present'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        {grade.rate}%
                      </p>
                    </div>
                  </div>
                  
                  <div className="relative w-full bg-slate-200 rounded-full h-4 overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${grade.rate}%` }}
                      transition={{ duration: 1, delay: 0.2 + index * 0.1, ease: "easeOut" }}
                      className="bg-gradient-to-r from-indigo-500 to-purple-600 h-4 rounded-full shadow-lg"
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB: BY SECTION */}
        {activeTab === 'sections' && (
          <motion.div
            key="sections"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl p-8 shadow-lg border-2 border-slate-200/50"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {language === 'ar' ? 'عرض حسب الشعبة' : 'View by Section'}
                </h2>
                <p className="text-sm text-slate-600 font-medium">
                  {language === 'ar' ? 'تفاصيل الحضور لكل طالب' : 'Detailed attendance per student'}
                </p>
              </div>
            </div>
            
            {!selectedGrade || !selectedSection ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-16 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl"
              >
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-100 to-blue-100 flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <BookOpen className="w-10 h-10 text-cyan-600" />
                </div>
                <p className="text-slate-700 font-semibold text-lg mb-8">
                  {language === 'ar' ? 'اختر صف وشعبة لعرض حالة الطلاب' : 'Select a grade and section to view student status'}
                </p>
                
                <div className="flex gap-4 justify-center">
                  <select 
                    className="px-6 py-3 border-2 border-slate-300 rounded-2xl font-semibold text-slate-700 bg-white hover:border-indigo-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all"
                    onChange={(e) => setSelectedGrade(Number(e.target.value))}
                  >
                    <option value="">{language === 'ar' ? 'اختر الصف' : 'Select Grade'}</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(g => (
                      <option key={g} value={g}>Grade {g}</option>
                    ))}
                  </select>
                  
                  <select 
                    className="px-6 py-3 border-2 border-slate-300 rounded-2xl font-semibold text-slate-700 bg-white hover:border-indigo-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all"
                    onChange={(e) => setSelectedSection(e.target.value)}
                  >
                    <option value="">{language === 'ar' ? 'اختر الشعبة' : 'Select Section'}</option>
                    {['A', 'B', 'C', 'D', 'E'].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </motion.div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border-2 border-indigo-200">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Grade {selectedGrade} - Section {selectedSection}
                    </h3>
                  </div>
                  <button 
                    onClick={() => { setSelectedGrade(null); setSelectedSection(null); }}
                    className="px-4 py-2 text-sm text-indigo-700 hover:text-indigo-800 font-bold bg-white rounded-xl border-2 border-indigo-200 hover:border-indigo-300 transition-all"
                  >
                    {language === 'ar' ? 'تغيير' : 'Change'}
                  </button>
                </div>
                
                <div className="overflow-x-auto rounded-2xl border-2 border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b-2 border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100 text-slate-700">
                        <th className="py-4 px-4 font-bold">{language === 'ar' ? 'الطالب' : 'Student'}</th>
                        <th className="py-4 px-4 font-bold text-center">{language === 'ar' ? 'الحصة 1' : 'Period 1'}</th>
                        <th className="py-4 px-4 font-bold text-center">{language === 'ar' ? 'الحصة 2' : 'Period 2'}</th>
                        <th className="py-4 px-4 font-bold text-center">{language === 'ar' ? 'الحصة 3' : 'Period 3'}</th>
                        <th className="py-4 px-4 font-bold text-center">{language === 'ar' ? 'الحصة 4' : 'Period 4'}</th>
                        <th className="py-4 px-4 font-bold text-center">{language === 'ar' ? 'الحصة 5' : 'Period 5'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loadingPeriods ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center">
                            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                            <p className="text-slate-600 font-medium">
                              {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
                            </p>
                          </td>
                        </tr>
                      ) : studentPeriods?.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-600 font-medium">
                            {language === 'ar' ? 'لا يوجد طلاب' : 'No students found'}
                          </td>
                        </tr>
                      ) : (
                        studentPeriods?.map((student: any, index: number) => (
                          <motion.tr 
                            key={student.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.03 }}
                            className="border-b border-slate-100 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all"
                          >
                            <td className="py-4 px-4 font-bold text-slate-900">
                              {language === 'ar' ? student.full_name_ar : student.full_name_en || student.full_name_ar}
                            </td>
                            {[1, 2, 3, 4, 5].map(period => {
                              const status = student.periods?.[period] || 'absent';
                              return (
                                <td key={period} className="py-4 px-4 text-center">
                                  <span className={`inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold shadow-sm ${
                                    status === 'present' 
                                      ? 'bg-emerald-100 text-emerald-700 border-2 border-emerald-200' 
                                      : status === 'late'
                                      ? 'bg-amber-100 text-amber-700 border-2 border-amber-200'
                                      : 'bg-rose-100 text-rose-700 border-2 border-rose-200'
                                  }`}>
                                    {status === 'present' 
                                      ? (language === 'ar' ? 'حاضر' : 'Present')
                                      : status === 'late'
                                      ? (language === 'ar' ? 'متأخر' : 'Late')
                                      : (language === 'ar' ? 'غائب' : 'Absent')
                                    }
                                  </span>
                                </td>
                              );
                            })}
                          </motion.tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
