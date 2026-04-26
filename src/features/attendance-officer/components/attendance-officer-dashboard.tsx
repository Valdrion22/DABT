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
  const debouncedSearch = useDebounce(searchQuery, 500);
  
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
    scannedClasses: teacherScans?.length || 0,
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
    <div className="w-full space-y-8 max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 min-h-screen bg-slate-50">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {language === 'ar' ? `${userName} - مسؤول الحضور` : `${userName} - Attendance Officer`}
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            {language === 'ar' 
              ? 'مراقبة تسجيل المعلمين، إدارة الفصول المفقودة، عرض حسب الصف والشعبة' 
              : 'Monitor teacher scanning, manage missing classes, view by grade and section'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={language === 'ar' ? 'بحث عن طالب...' : 'Search student...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all w-64"
            />
            {searchLoading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Search Results Dropdown */}
      {searchQuery.length >= 2 && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 max-h-96 overflow-y-auto"
          >
            <h3 className="font-bold text-slate-800 mb-3">
              {language === 'ar' ? 'نتائج البحث' : 'Search Results'}
            </h3>
            
            {searchLoading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : searchResults.length === 0 ? (
              <p className="text-slate-500 text-center py-4">
                {language === 'ar' ? 'لا توجد نتائج' : 'No results found'}
              </p>
            ) : (
              <div className="space-y-2">
                {searchResults.map((student: any) => (
                  <div
                    key={student.id}
                    className="p-3 bg-slate-50 rounded-xl hover:bg-slate-100 cursor-pointer transition-colors"
                    onClick={() => {
                      window.location.href = `/dashboard/attendance-officer/student/${student.id}`;
                    }}
                  >
                    <p className="font-bold text-slate-800">
                      {language === 'ar' ? student.full_name_ar : student.full_name_en || student.full_name_ar}
                    </p>
                    <p className="text-sm text-slate-500">
                      Grade {student.grade} - {student.section}
                      {student.student_id_number && ` • ID: ${student.student_id_number}`}
                    </p>
                    {student.daily_attendance_summary && student.daily_attendance_summary.length > 0 && (
                      <p className="text-xs text-slate-400 mt-1">
                        {language === 'ar' ? 'آخر حالة: ' : 'Last status: '}
                        <span className={`font-semibold ${
                          student.daily_attendance_summary[0].computed_status === 'present' 
                            ? 'text-emerald-600' 
                            : student.daily_attendance_summary[0].computed_status === 'late'
                            ? 'text-amber-600'
                            : 'text-rose-600'
                        }`}>
                          {student.daily_attendance_summary[0].computed_status}
                        </span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
      
      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-all"
          >
            <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 group-hover:scale-150 transition-transform duration-500" style={{ backgroundColor: metric.color }}></div>
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: metric.bgColor }}
              >
                <metric.icon className="w-6 h-6" style={{ color: metric.color }} />
              </div>
            </div>
            <div className="relative z-10">
              <p className="text-4xl font-extrabold text-slate-800 mb-1">{metric.value}</p>
              <p className="text-sm font-medium text-slate-500">{metric.label}</p>
            </div>
          </div>
        ))}
      </div>
      
      {/* Tabs */}
      <div className="flex overflow-x-auto pb-2 scrollbar-hide space-x-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* TAB: OVERVIEW */}
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Teacher Scans */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <h2 className="text-xl font-bold text-slate-800 mb-4">
                  {language === 'ar' ? 'آخر عمليات المسح' : 'Recent Scans'}
                </h2>
                <div className="space-y-3">
                  {teacherScans?.slice(0, 5).map((session: any) => (
                    <div key={session.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <div>
                        <p className="font-bold text-slate-800">
                          {language === 'ar' ? session.teachers?.full_name_ar : session.teachers?.full_name_en || session.teachers?.full_name_ar}
                        </p>
                        <p className="text-sm text-slate-500">
                          Grade {session.classes?.grade} - {session.classes?.section} • {session.unique_students} students
                        </p>
                      </div>
                      <span className="text-xs text-slate-400">
                        {new Date(session.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Missing Classes Alert */}
              <div className="bg-gradient-to-br from-rose-500 to-pink-600 rounded-3xl p-6 shadow-md text-white">
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle className="w-8 h-8" />
                  <h2 className="text-xl font-bold">
                    {language === 'ar' ? 'فصول بدون حضور' : 'Classes Without Attendance'}
                  </h2>
                </div>
                <p className="text-2xl font-extrabold mb-4">{missingClasses?.length || 0} {language === 'ar' ? 'فصل' : 'Classes'}</p>
                <button 
                  onClick={() => setActiveTab('missing')}
                  className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/20 rounded-xl p-3 flex items-center justify-between transition-colors"
                >
                  <span className="font-semibold">{language === 'ar' ? 'عرض التفاصيل' : 'View Details'}</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB: TEACHERS */}
        {activeTab === 'teachers' && (
          <motion.div
            key="teachers"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100"
          >
            <h2 className="text-xl font-bold text-slate-800 mb-6">
              {language === 'ar' ? 'المعلمون الذين سجلوا الحضور اليوم' : 'Teachers Who Scanned Attendance Today'}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500 text-sm">
                    <th className="py-4 font-semibold">{language === 'ar' ? 'المعلم' : 'Teacher'}</th>
                    <th className="py-4 font-semibold">{language === 'ar' ? 'الفصل' : 'Class'}</th>
                    <th className="py-4 font-semibold">{language === 'ar' ? 'الطلاب' : 'Students'}</th>
                    <th className="py-4 font-semibold">{language === 'ar' ? 'الوقت' : 'Time'}</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {teacherScans?.map((session: any) => (
                    <tr key={session.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="py-4 font-bold text-slate-800">
                        {language === 'ar' ? session.teachers?.full_name_ar : session.teachers?.full_name_en || session.teachers?.full_name_ar}
                      </td>
                      <td className="py-4 text-slate-600">
                        Grade {session.classes?.grade} - {session.classes?.section}
                      </td>
                      <td className="py-4 text-slate-600">{session.unique_students}</td>
                      <td className="py-4 text-slate-400">
                        {new Date(session.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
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
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {language === 'ar' ? 'الفصول بدون حضور' : 'Classes Without Attendance'}
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  {language === 'ar' ? 'فصول لم يتم تسجيل الحضور لها اليوم' : 'Classes that haven\'t had attendance taken today'}
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {missingClasses?.map((cls: any) => (
                <div key={cls.id} className="border border-rose-200 rounded-2xl p-5 bg-rose-50/50">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-slate-800 text-lg">
                        Grade {cls.grade} - {cls.section}
                      </h3>
                      <p className="text-sm text-slate-600">
                        {language === 'ar' ? cls.teachers?.full_name_ar : cls.teachers?.full_name_en || cls.teachers?.full_name_ar}
                      </p>
                    </div>
                    <XCircle className="w-5 h-5 text-rose-500" />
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
                      className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2"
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
                      className="flex-1 py-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <Copy className="w-4 h-4" />
                      {language === 'ar' ? 'نسخ' : 'Copy'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB: BY GRADE */}
        {activeTab === 'grades' && (
          <motion.div
            key="grades"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100"
          >
            <h2 className="text-xl font-bold text-slate-800 mb-6">
              {language === 'ar' ? 'معدل الحضور حسب الصف' : 'Attendance Rate by Grade'}
            </h2>
            
            <div className="space-y-4">
              {gradeRates?.map((grade: any) => (
                <div key={grade.grade} className="border border-slate-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-slate-800 text-lg">
                        {language === 'ar' ? `الصف ${grade.grade}` : `Grade ${grade.grade}`}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {grade.present} / {grade.total} {language === 'ar' ? 'حاضر' : 'present'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-indigo-600">{grade.rate}%</p>
                    </div>
                  </div>
                  
                  <div className="w-full bg-slate-200 rounded-full h-3">
                    <div 
                      className="bg-indigo-600 h-3 rounded-full transition-all" 
                      style={{ width: `${grade.rate}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB: BY SECTION */}
        {activeTab === 'sections' && (
          <motion.div
            key="sections"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100"
          >
            <h2 className="text-xl font-bold text-slate-800 mb-6">
              {language === 'ar' ? 'عرض حسب الشعبة' : 'View by Section'}
            </h2>
            
            {!selectedGrade || !selectedSection ? (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 mb-6">
                  {language === 'ar' ? 'اختر صف وشعبة لعرض حالة الطلاب' : 'Select a grade and section to view student status'}
                </p>
                
                <div className="flex gap-4 justify-center">
                  <select 
                    className="px-4 py-2 border border-slate-200 rounded-xl"
                    onChange={(e) => setSelectedGrade(Number(e.target.value))}
                  >
                    <option value="">{language === 'ar' ? 'اختر الصف' : 'Select Grade'}</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(g => (
                      <option key={g} value={g}>Grade {g}</option>
                    ))}
                  </select>
                  
                  <select 
                    className="px-4 py-2 border border-slate-200 rounded-xl"
                    onChange={(e) => setSelectedSection(e.target.value)}
                  >
                    <option value="">{language === 'ar' ? 'اختر الشعبة' : 'Select Section'}</option>
                    {['A', 'B', 'C', 'D', 'E'].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-slate-800">
                    Grade {selectedGrade} - Section {selectedSection}
                  </h3>
                  <button 
                    onClick={() => { setSelectedGrade(null); setSelectedSection(null); }}
                    className="text-sm text-indigo-600 hover:text-indigo-700 font-semibold"
                  >
                    {language === 'ar' ? 'تغيير' : 'Change'}
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-500">
                        <th className="py-3 font-semibold">{language === 'ar' ? 'الطالب' : 'Student'}</th>
                        <th className="py-3 font-semibold text-center">{language === 'ar' ? 'الحصة 1' : 'Period 1'}</th>
                        <th className="py-3 font-semibold text-center">{language === 'ar' ? 'الحصة 2' : 'Period 2'}</th>
                        <th className="py-3 font-semibold text-center">{language === 'ar' ? 'الحصة 3' : 'Period 3'}</th>
                        <th className="py-3 font-semibold text-center">{language === 'ar' ? 'الحصة 4' : 'Period 4'}</th>
                        <th className="py-3 font-semibold text-center">{language === 'ar' ? 'الحصة 5' : 'Period 5'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loadingPeriods ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-500">
                            {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
                          </td>
                        </tr>
                      ) : studentPeriods?.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-500">
                            {language === 'ar' ? 'لا يوجد طلاب' : 'No students found'}
                          </td>
                        </tr>
                      ) : (
                        studentPeriods?.map((student: any) => (
                          <tr key={student.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                            <td className="py-3 font-bold text-slate-800">
                              {language === 'ar' ? student.full_name_ar : student.full_name_en || student.full_name_ar}
                            </td>
                            {[1, 2, 3, 4, 5].map(period => {
                              const status = student.periods?.[period] || 'absent';
                              return (
                                <td key={period} className="py-3 text-center">
                                  <span className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold ${
                                    status === 'present' 
                                      ? 'bg-emerald-100 text-emerald-700' 
                                      : status === 'late'
                                      ? 'bg-amber-100 text-amber-700'
                                      : 'bg-rose-100 text-rose-700'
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
                          </tr>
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
