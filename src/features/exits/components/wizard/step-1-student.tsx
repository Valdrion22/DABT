'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Search, Loader2, Sparkles } from 'lucide-react';
import { useState, useEffect, useMemo, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useSmartStudents } from '@/lib/intelligence/smart-student-loader';
import type { Database } from '@/types/database.types';
import { useTranslation } from '@/lib/i18n';
import { SkeletonGrid } from '@/components/ui/skeleton';
import { useSearchKeyboardShortcuts, useWizardKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts';
import { useSelectionHaptic } from '@/lib/hooks/useHapticFeedback';

type Student = Database['public']['Tables']['students']['Row'];

interface Step1StudentProps {
  mode: 'single' | 'group';
  selectedIds: string[];
  onToggle: (id: string) => void;
  onContinue: () => void;
}

export function Step1Student({ 
  mode, 
  selectedIds, 
  onToggle, 
  onContinue
}: Step1StudentProps) {
  const { t, language } = useTranslation();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentTeacherClass, setCurrentTeacherClass] = useState<{ grade: string; section: string } | null>(null);
  const [teacherId, setTeacherId] = useState<string | undefined>();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { onToggle: hapticToggle } = useSelectionHaptic();
  
  // Filters
  const [selectedGrade, setSelectedGrade] = useState<string | 'all'>('all');
  const [selectedSection, setSelectedSection] = useState<string | 'all'>('all');

  // Keyboard shortcuts
  useSearchKeyboardShortcuts({
    onFocus: () => searchInputRef.current?.focus(),
  });

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch teacher context once
  useEffect(() => {
    async function fetchTeacherContext() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        setTeacherId(user.id);

        const response = await fetch(`/api/teacher/context?teacherId=${user.id}`);
        if (!response.ok) return;

        const context = await response.json();
        const currentClass = context.currentClass || null;

        if (currentClass?.grade && currentClass?.section) {
          setCurrentTeacherClass({
            grade: String(currentClass.grade),
            section: String(currentClass.section),
          });
          setSelectedGrade(String(currentClass.grade));
          setSelectedSection(String(currentClass.section));
        }
      } catch (err) {
        console.error('Failed to fetch teacher context:', err);
      }
    }
    fetchTeacherContext();
  }, []);

  // Use smart student loader with caching (no search param - filter client-side)
  const { data: smartData, error: queryError, isLoading } = useSmartStudents(
    {
      useSmartContext: true,
    },
    teacherId
  );

  const students = useMemo<any[]>(() => (smartData?.students || []) as any[], [smartData]);
  const error = queryError ? 'Failed to load students' : null;

  // Client-side filtering for search, grade, and section
  const filteredStudents = useMemo(() => {
    let filtered = students;
    
    // Apply search filter
    if (debouncedSearch && debouncedSearch.length >= 2) {
      const searchLower = debouncedSearch.toLowerCase();
      filtered = filtered.filter((s: any) =>
        s?.full_name_ar?.toLowerCase().includes(searchLower) ||
        s.full_name_en?.toLowerCase().includes(searchLower) ||
        s.student_number?.includes(debouncedSearch) ||
        s.student_id_number?.includes(debouncedSearch)
      );
    }
    
    // Apply grade/section filters
    return filtered.filter((s: any) => {
      const matchesGrade = selectedGrade === 'all' || String(s.grade) === String(selectedGrade);
      const matchesSection = selectedSection === 'all' || String(s.section) === String(selectedSection);
      return matchesGrade && matchesSection;
    });
  }, [students, selectedGrade, selectedSection, debouncedSearch]);

  // Get unique grades and sections for filters
  const availableGrades = useMemo(() => 
    Array.from(new Set(students.map((s: any) => String(s.grade)).filter(Boolean))).sort(),
    [students]
  );
  
  const availableSections = useMemo(() => 
    Array.from(new Set(students.map((s: any) => String(s.section)).filter(Boolean))).sort(),
    [students]
  );

  // Calculate if user can continue (must be declared before use in keyboard shortcuts)
  const canContinue = selectedIds.length > 0;

  // Keyboard shortcuts (must come after canContinue declaration)
  useWizardKeyboardShortcuts({
    onContinue: mode === 'group' && canContinue ? onContinue : undefined,
    canContinue: mode === 'group' && selectedIds.length > 0,
  });

  const getInitials = (nameAr: string | null) => {
    if (!nameAr) return '؟';
    const parts = String(nameAr).split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return nameAr.substring(0, 2);
  };

  // Auto-advance for single mode
  const handleStudentClick = (id: string) => {
    hapticToggle(selectedIds.includes(id));
    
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
          {mode === 'single' ? t.wizard.selectStudent : t.exits.selectStudents}
        </h2>
        <p className="text-lg text-gray-600">
          {mode === 'single' 
            ? t.exits.tapStudent 
            : `${t.exits.chooseAllStudents} • ${selectedIds.length} ${t.exits.selected}`
          }
        </p>
      </motion.div>

      {/* Search */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or ID..."
            className="w-full pl-12 pr-5 py-4 bg-white border-0 rounded-2xl shadow-[0_4px_0_0_#E5E5E5] focus:shadow-[0_6px_0_0_#E5E5E5] focus:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all text-lg placeholder:text-gray-400"
            aria-label="Search students by name or ID"
            role="searchbox"
          />
        </div>
        <p className="text-xs text-gray-500 mt-2" role="status" aria-live="polite">
          Press <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono">Cmd+K</kbd> or <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono">/</kbd> to focus search
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="flex gap-3"
        role="group"
        aria-label="Filter students by grade and section"
      >
        {/* Grade Filter */}
        <div className="flex-1">
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value === 'all' ? 'all' : e.target.value)}
            className="w-full px-4 py-3 bg-white border-0 rounded-xl shadow-[0_2px_0_0_#E5E5E5] focus:shadow-[0_4px_0_0_#E5E5E5] focus:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all text-base font-semibold text-gray-700"
            aria-label="Filter by grade"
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
            aria-label="Filter by section"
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

      {/* Error State - No loading spinner, instant display */}
      {error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-50 border-0 rounded-2xl p-6 text-center shadow-[0_4px_0_0_#FCA5A5]"
        >
          <p className="text-red-600 font-bold text-lg mb-2">{t.wizard.failedToLoadStudents}</p>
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
          <p className="text-gray-700 font-bold text-lg mb-2">{t.wizard.noStudentsFound}</p>
          <p className="text-gray-500">
            {search ? t.wizard.tryDifferentSearchTerm : t.wizard.noStudentsAvailable}
          </p>
        </motion.div>
      )}

      {/* Student List - Replace loading spinner with skeleton */}
      {isLoading && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <SkeletonGrid count={8} columns={4} itemClassName="h-32" />
        </motion.div>
      )}

      {!isLoading && !error && filteredStudents.length > 0 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 flex-1 overflow-y-auto pr-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          <AnimatePresence mode="popLayout">
            {filteredStudents.map((student: any, index: number) => {
              const isSelected = selectedIds.includes(student.id);
              const initials = getInitials(student?.full_name_ar);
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
                  className={`w-full rounded-2xl p-4 transition-all border-0 flex flex-col items-center text-center min-h-[44px] ${
                    isSelected
                      ? 'bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-[0_6px_0_0_#7E22CE]'
                      : 'bg-white shadow-[0_4px_0_0_#E5E5E5] hover:shadow-[0_6px_0_0_#E5E5E5]'
                  } focus:outline-none focus:ring-4 focus:ring-purple-500/30`}
                  aria-label={`${isSelected ? 'Deselect' : 'Select'} student ${student?.full_name_ar || student.full_name_en}`}
                  aria-pressed={isSelected}
                  role="button"
                  tabIndex={0}
                >
                  <div className="relative mb-3">
                    <motion.div 
                      className={`w-16 h-16 rounded-xl flex items-center justify-center font-bold text-lg ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-gradient-to-br from-purple-100 to-purple-200 text-purple-700'
                      }`}
                      animate={isSelected ? { rotate: [0, -10, 10, 0] } : {}}
                      transition={{ duration: 0.5 }}
                      aria-hidden="true"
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
                          aria-hidden="true"
                        >
                          <CheckCircle2 className="w-6 h-6 text-white" strokeWidth={2.5} fill="currentColor" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="w-full">
                    <p className={`font-bold text-base mb-1 line-clamp-2 ${isSelected ? 'text-white' : 'text-gray-900'}`} dir="rtl">
                      {student?.full_name_ar || student.full_name_en || 'Unknown'}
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
              className={`w-full py-5 rounded-2xl font-bold text-lg transition-all border-0 min-h-[44px] ${
                canContinue && !isLoading
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-[0_6px_0_0_#7E22CE] hover:shadow-[0_8px_0_0_#7E22CE] active:shadow-[0_3px_0_0_#7E22CE]'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-[0_4px_0_0_#D1D5DB]'
              } focus:outline-none focus:ring-4 focus:ring-purple-500/30`}
              aria-label={canContinue ? `Continue with ${selectedIds.length} selected student${selectedIds.length > 1 ? 's' : ''}` : 'Select at least one student to continue'}
              aria-disabled={!canContinue || isLoading}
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
