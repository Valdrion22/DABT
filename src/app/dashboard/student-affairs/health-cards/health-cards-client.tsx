'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useTranslation } from '@/lib/i18n';
import { Search, Plus, Heart, Calendar, User } from 'lucide-react';
import { HealthCardWizard } from '@/features/health-cards/components/health-card-wizard.backup';
import { HealthCardDisplay } from '@/features/students/components/health-card-display';
import { motion } from 'framer-motion';

interface HealthCardsClientProps {
  schoolId: string;
  userName: string;
  userNameAr: string;
}

interface Student {
  id: number;
  student_id_number: string;
  full_name_ar: string;
  full_name_en: string;
  grade: string;
  section: string;
}

export function HealthCardsClient({ schoolId, userName, userNameAr }: HealthCardsClientProps) {
  const { language } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showWizard, setShowWizard] = useState(false);

  // Search students
  const { data: students, isLoading: searchLoading } = useQuery({
    queryKey: ['students-search', schoolId, searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 2) return [];

      const supabase = await createClient();
      const { data, error } = await supabase
        .from('students')
        .select('id, student_id_number, full_name_ar, full_name_en, grade, section')
        .eq('school_id', schoolId)
        .or(`full_name_ar.ilike.%${searchQuery}%,full_name_en.ilike.%${searchQuery}%,student_id_number.ilike.%${searchQuery}%`)
        .limit(10);

      if (error) throw error;
      return data as Student[];
    },
    enabled: searchQuery.length >= 2,
  });

  // Get health cards for selected student
  const { data: healthCards, refetch: refetchHealthCards } = useQuery({
    queryKey: ['health-cards', selectedStudent?.id],
    queryFn: async () => {
      if (!selectedStudent) return [];

      const response = await fetch(`/api/student-affairs/health-cards?student_id=${selectedStudent.id}`);
      if (!response.ok) throw new Error('Failed to fetch health cards');
      const result = await response.json();
      return result.data || [];
    },
    enabled: !!selectedStudent,
  });

  const handleCreateCard = () => {
    setShowWizard(true);
  };

  const handleWizardSuccess = () => {
    setShowWizard(false);
    refetchHealthCards();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-800">
                {language === 'ar' ? 'البطاقات الصحية' : 'Health Cards'}
              </h1>
              <p className="text-slate-600">
                {language === 'ar' ? 'إدارة التصاريح الصحية للطلاب' : 'Manage student health permissions'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Search */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-4">
              <h2 className="text-lg font-bold text-slate-800 mb-4">
                {language === 'ar' ? 'البحث عن طالب' : 'Search Student'}
              </h2>

              {/* Search Input */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'ar' ? 'اسم الطالب أو الرقم...' : 'Student name or ID...'}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-purple-500 focus:outline-none"
                />
              </div>

              {/* Search Results */}
              {searchLoading && (
                <div className="text-center py-4 text-slate-500">
                  {language === 'ar' ? 'جاري البحث...' : 'Searching...'}
                </div>
              )}

              {students && students.length > 0 && (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {students.map((student) => (
                    <button
                      key={student.id}
                      onClick={() => setSelectedStudent(student)}
                      className={`w-full p-3 rounded-xl text-left transition-all ${
                        selectedStudent?.id === student.id
                          ? 'bg-purple-100 border-2 border-purple-500'
                          : 'bg-slate-50 border-2 border-transparent hover:border-purple-300'
                      }`}
                    >
                      <div className="font-bold text-slate-800">
                        {language === 'ar' ? student.full_name_ar : student.full_name_en}
                      </div>
                      <div className="text-sm text-slate-600">
                        {student.grade} - {student.section} • ID: {student.id}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {searchQuery.length >= 2 && students && students.length === 0 && !searchLoading && (
                <div className="text-center py-4 text-slate-500">
                  {language === 'ar' ? 'لا توجد نتائج' : 'No results'}
                </div>
              )}
            </div>
          </div>

          {/* Right: Student Details & Health Cards */}
          <div className="lg:col-span-2">
            {!selectedStudent ? (
              <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                <User className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500">
                  {language === 'ar' ? 'ابحث عن طالب لعرض البطاقات الصحية' : 'Search for a student to view health cards'}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Student Info */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-800">
                        {language === 'ar' ? selectedStudent.full_name_ar : selectedStudent.full_name_en}
                      </h2>
                      <p className="text-slate-600">
                        {selectedStudent.grade} - {selectedStudent.section} • ID: {selectedStudent.id}
                      </p>
                    </div>
                    <button
                      onClick={handleCreateCard}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      {language === 'ar' ? 'بطاقة جديدة' : 'New Card'}
                    </button>
                  </div>
                </div>

                {/* Health Cards */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  {healthCards && healthCards.length > 0 ? (
                    <HealthCardDisplay healthCards={healthCards} isRTL={language === 'ar'} />
                  ) : (
                    <div className="text-center py-12">
                      <Calendar className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                      <p className="text-slate-500 mb-4">
                        {language === 'ar' ? 'لا توجد بطاقات صحية' : 'No health cards'}
                      </p>
                      <button
                        onClick={handleCreateCard}
                        className="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors"
                      >
                        {language === 'ar' ? 'إنشاء بطاقة صحية' : 'Create Health Card'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Wizard Modal */}
      {showWizard && selectedStudent && (
        <HealthCardWizard
          studentId={selectedStudent.id}
          studentName={language === 'ar' ? selectedStudent.full_name_ar : selectedStudent.full_name_en}
          schoolId={schoolId}
          onClose={() => setShowWizard(false)}
          onSuccess={handleWizardSuccess}
        />
      )}
    </div>
  );
}
