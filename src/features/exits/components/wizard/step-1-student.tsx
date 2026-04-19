'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Search, Loader2, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];

interface Step1StudentProps {
  mode: 'single' | 'group';
  selectedIds: number[];
  onToggle: (id: number) => void;
  onContinue: () => void;
  onSwitchToScanner?: () => void;
}

export function Step1Student({ 
  mode, 
  selectedIds, 
  onToggle, 
  onContinue,
  onSwitchToScanner
}: Step1StudentProps) {
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTeacherClass, setCurrentTeacherClass] = useState<{ grade: number; section: string } | null>(null);
  
  // Filters
  const [selectedGrade, setSelectedGrade] = useState<number | 'all'>('all');
  const [selectedSection, setSelectedSection] = useState<string | 'all'>('all');

  useEffect(() => {
    async function fetchData() {
      try {
        const supabase = createClient();
        
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('school_id, person_id')
          .eq('id', user.id)
          .single<{ school_id: string; person_id: number }>();

        if (userError || !userData) throw new Error('User data not found');
        const schoolId = userData.school_id;
        if (!schoolId) throw new Error('School not found');

        // Fetch teacher's current class from schedule
        if (userData.person_id) {
          const now = new Date();
          const dayOfWeek = now.getDay();
          const currentTime = now.toTimeString().slice(0, 5);

          const { data: scheduleData } = await supabase
            .from('schedules')
            .select('grade, section')
            .eq('teacher_id', userData.person_id)
            .eq('day_of_week', dayOfWeek)
            .lte('start_time', currentTime)
            .gte('end_time', currentTime)
            .single<{ grade: number; section: string }>();

          if (scheduleData) {
            setCurrentTeacherClass({ grade: scheduleData.grade, section: scheduleData.section });
            setSelectedGrade(scheduleData.grade);
            setSelectedSection(scheduleData.section);
          }
        }

        const { data, error: studentsError } = await supabase
          .from('students')
          .select('*')
          .eq('school_id', schoolId)
          .order('full_name_ar', { ascending: true });

        if (studentsError) throw studentsError;
        
        setStudents(data || []);
      } catch (err) {
        console.error('Failed to fetch students:', err);
        setError(err instanceof Error ? err.message : 'Failed to load students');
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, []);

  const filteredStudents = students.filter(s => {
    // Skip search filter if search is empty or too short
    if (!search || search.length < 1) {
      // Only apply grade and section filters
      const matchesGrade = selectedGrade === 'all' || s.grade === selectedGrade;
      const matchesSection = selectedSection === 'all' || s.section === selectedSection;
      return matchesGrade && matchesSection;
    }
    
    // Search filter - only apply if search has content
    const searchLower = search.toLowerCase();
    const matchesSearch = s.full_name_ar?.toLowerCase().includes(searchLower) || 
      s.full_name_en?.toLowerCase().includes(searchLower) ||
      s.id?.toString().includes(search);
    
    // Grade filter
    const matchesGrade = selectedGrade === 'all' || s.grade === selectedGrade;
    
    // Section filter
    const matchesSection = selectedSection === 'all' || s.section === selectedSection;
    
    return matchesSearch && matchesGrade && matchesSection;
  });

  // Get unique grades and sections for filters
  const availableGrades = Array.from(new Set(students.map(s => s.grade))).sort((a, b) => a - b);
  const availableSections = Array.from(new Set(students.map(s => s.section).filter(Boolean))).sort();

  const canContinue = selectedIds.length > 0;

  const getInitials = (nameAr: string | null) => {
    if (!nameAr) return '؟';
    const parts = nameAr.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return nameAr.substring(0, 2);
  };

  // Auto-advance for single mode
  const handleStudentClick = (id: number) => {
    if (mode === 'single') {
      onToggle(id);
      // Auto-advance after brief delay for visual feedback
      setTimeout(() => {
        onContinue();
      }, 400);
    } else {
      onToggle(id);
    }
  };

  return (
    <div className="space-y-6 flex-1 flex flex-col pb-32">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center flex-shrink-0"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 mb-4 shadow-lg"
        >
          <Sparkles className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">
          {mode === 'single' ? 'Select Student' : 'Select Students'}
        </h2>
        <p className="text-lg text-gray-600">
          {mode === 'single' 
            ? 'Tap a student to continue' 
            : `Choose all students • ${selectedIds.length} selected`
          }
        </p>
      </motion.div>

      {/* Search with QR Scanner Button */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex gap-3"
      >
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or ID..."
            className="w-full pl-12 pr-5 py-4 bg-white border-0 rounded-2xl shadow-[0_4px_0_0_#E5E5E5] focus:shadow-[0_6px_0_0_#E5E5E5] focus:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all text-lg placeholder:text-gray-400"
            disabled={isLoading}
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onSwitchToScanner || (() => {})}
          disabled={!onSwitchToScanner}
          className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-[0_4px_0_0_#7E22CE] hover:shadow-[0_6px_0_0_#7E22CE] hover:-translate-y-0.5 active:shadow-[0_2px_0_0_#7E22CE] active:translate-y-0.5 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          title="Scan QR Code"
        >
          <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
          </svg>
        </motion.button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="flex gap-3"
      >
        {/* Grade Filter */}
        <div className="flex-1">
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
            className="w-full px-4 py-3 bg-white border-0 rounded-xl shadow-[0_2px_0_0_#E5E5E5] focus:shadow-[0_4px_0_0_#E5E5E5] focus:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all text-base font-semibold text-gray-700"
            disabled={isLoading}
          >
            <option value="all">All Grades</option>
            {availableGrades.map(grade => (
              <option key={grade} value={grade}>
                Grade {grade}
                {currentTeacherClass?.grade === grade ? ' (Current)' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Section Filter */}
        <div className="flex-1">
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="w-full px-4 py-3 bg-white border-0 rounded-xl shadow-[0_2px_0_0_#E5E5E5] focus:shadow-[0_4px_0_0_#E5E5E5] focus:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all text-base font-semibold text-gray-700"
            disabled={isLoading}
          >
            <option value="all">All Sections</option>
            {availableSections.map(section => (
              <option key={section} value={section}>
                Section {section}
                {currentTeacherClass?.section === section ? ' (Current)' : ''}
              </option>
            ))}
          </select>
        </div>
      </motion.div>

      {/* Loading State */}
      {isLoading && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16"
        >
          <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-4" />
          <p className="text-gray-600 font-semibold text-lg">Loading students...</p>
        </motion.div>
      )}

      {/* Error State */}
      {error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-50 border-0 rounded-2xl p-6 text-center shadow-[0_4px_0_0_#FCA5A5]"
        >
          <p className="text-red-600 font-bold text-lg mb-2">Failed to load students</p>
          <p className="text-sm text-red-500">{error}</p>
        </motion.div>
      )}

      {/* Empty State */}
      {!isLoading && !error && filteredStudents.length === 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gray-50 border-0 rounded-2xl p-12 text-center shadow-[0_4px_0_0_#E5E5E5]"
        >
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-gray-700 font-bold text-lg mb-2">No students found</p>
          <p className="text-gray-500">
            {search ? 'Try a different search term' : 'No students available'}
          </p>
        </motion.div>
      )}

      {/* Student List */}
      {!isLoading && !error && filteredStudents.length > 0 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 flex-1 overflow-y-auto pr-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          <AnimatePresence mode="popLayout">
            {filteredStudents.map((student, index) => {
              const isSelected = selectedIds.includes(student.id);
              const initials = getInitials(student.full_name_ar);
              const gradeSection = `Grade ${student.grade}${student.section ? `-${student.section}` : ''}`;
              
              return (
                <motion.button
                  key={student.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ 
                    delay: Math.min(index * 0.03, 0.3),
                    layout: { type: "spring", bounce: 0.2 }
                  }}
                  whileHover={{ scale: 1.05, y: -4 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleStudentClick(student.id)}
                  className={`w-full rounded-2xl p-4 transition-all border-0 flex flex-col items-center text-center ${
                    isSelected
                      ? 'bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-[0_6px_0_0_#7E22CE]'
                      : 'bg-white shadow-[0_4px_0_0_#E5E5E5] hover:shadow-[0_6px_0_0_#E5E5E5]'
                  }`}
                >
                  <div className="relative mb-3">
                    <motion.div 
                      className={`w-16 h-16 rounded-xl flex items-center justify-center font-bold text-lg ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-gradient-to-br from-purple-100 to-purple-200 text-purple-700'
                      }`}
                      animate={isSelected ? { rotate: [0, -10, 10, 0] } : {}}
                      transition={{ duration: 0.5 }}
                    >
                      {initials}
                    </motion.div>
                    <AnimatePresence>
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0, rotate: 180 }}
                          transition={{ type: "spring", bounce: 0.5 }}
                          className="absolute -top-1 -right-1"
                        >
                          <CheckCircle2 className="w-6 h-6 text-white" strokeWidth={2.5} fill="currentColor" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="w-full">
                    <p className={`font-bold text-base mb-1 line-clamp-2 ${isSelected ? 'text-white' : 'text-gray-900'}`} dir="rtl">
                      {student.full_name_ar || student.full_name_en || 'Unknown'}
                    </p>
                    <p className={`text-xs ${isSelected ? 'text-white/90' : 'text-gray-600'}`}>
                      {gradeSection}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Continue Button - Only for group mode */}
      {mode === 'group' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="fixed bottom-0 left-0 right-0 px-4 z-50 bg-gradient-to-t from-white via-white to-transparent pt-4"
          style={{
            paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)',
          }}
        >
          <div className="max-w-3xl mx-auto">
            <motion.button
              onClick={onContinue}
              disabled={!canContinue || isLoading}
              whileHover={canContinue ? { scale: 1.02, y: -2 } : {}}
              whileTap={canContinue ? { scale: 0.98 } : {}}
              className={`w-full py-5 rounded-2xl font-bold text-lg transition-all border-0 ${
                canContinue && !isLoading
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-[0_6px_0_0_#7E22CE] hover:shadow-[0_8px_0_0_#7E22CE] active:shadow-[0_3px_0_0_#7E22CE]'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-[0_4px_0_0_#D1D5DB]'
              }`}
            >
              {canContinue 
                ? `Continue with ${selectedIds.length} student${selectedIds.length > 1 ? 's' : ''}`
                : 'Select at least one student'
              }
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
