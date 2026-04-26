'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, User, Check } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useInstantStudents } from '@/lib/hooks/use-data';
import { useTranslation } from '@/lib/i18n';
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];

interface Step1StudentProps {
  selectedStudentId: number | null;
  onSelectStudent: (id: number) => void;
  onContinue: () => void;
  onSwitchToScanner?: () => void;
}

export function Step1Student({
  selectedStudentId,
  onSelectStudent,
  onContinue,
  onSwitchToScanner,
}: Step1StudentProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentTeacherClass, setCurrentTeacherClass] = useState<{ grade: number; section: string } | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<number | 'all'>('all');
  const [selectedSection, setSelectedSection] = useState<string | 'all'>('all');
  const [teacherId, setTeacherId] = useState<string | undefined>();

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch teacher context once
  useEffect(() => {
    async function fetchTeacherContext() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: userData } = await supabase
          .from('users')
          .select('person_id')
          .eq('id', user.id)
          .single<{ person_id: number }>();

        if (userData?.person_id) {
          setTeacherId(userData.person_id.toString());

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
            setCurrentTeacherClass(scheduleData);
            setSelectedGrade(scheduleData.grade);
            setSelectedSection(scheduleData.section);
          }
        }
      } catch (err) {
        console.error('Failed to fetch teacher context:', err);
      }
    }
    fetchTeacherContext();
  }, []);

  // Use instant student loader - <1ms synchronous access
  // Fallback to fetch if cache empty
  const [fetchedStudents, setFetchedStudents] = useState<Student[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const { data: cachedStudents, fromCache } = useInstantStudents(undefined);
  
  useEffect(() => {
    if (!fromCache && !isFetching && fetchedStudents.length === 0) {
      setIsFetching(true);
      const supabase = createClient();
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (!user) return;
        supabase
          .from('users')
          .select('school_id')
          .eq('id', user.id)
          .single<{ school_id: number }>()
          .then(({ data: userData }) => {
            if (!userData?.school_id) return;
            supabase
              .from('students')
              .select('*')
              .eq('school_id', userData.school_id)
              .order('full_name_ar')
              .then(({ data }) => {
                if (data) setFetchedStudents(data);
                setIsFetching(false);
              });
          });
      });
    }
  }, [fromCache, isFetching, fetchedStudents.length]);
  
  const students = useMemo(() => cachedStudents.length > 0 ? cachedStudents : fetchedStudents, [cachedStudents, fetchedStudents]);
  const isLoading = isFetching && students.length === 0;
  const error = null;

  // Client-side filtering for grade/section
  const filteredStudents = useMemo(() => {
    let filtered = students;
    
    // Apply search filter
    if (debouncedSearch && debouncedSearch.length >= 2) {
      const searchLower = debouncedSearch.toLowerCase();
      filtered = filtered.filter((s: any) =>
        s?.full_name_ar?.toLowerCase().includes(searchLower) ||
        s.full_name_en?.toLowerCase().includes(searchLower) ||
        s.student_id_number?.includes(debouncedSearch)
      );
    }
    
    // Apply grade/section filters
    return filtered.filter((s: any) => {
      const matchesGrade = selectedGrade === 'all' || s.grade === selectedGrade;
      const matchesSection = selectedSection === 'all' || s.section === selectedSection;
      return matchesGrade && matchesSection;
    });
  }, [students, selectedGrade, selectedSection, debouncedSearch]);

  const availableGrades = useMemo(() => 
    Array.from(new Set(students.map((s: any) => s.grade))).sort((a: any, b: any) => a - b),
    [students]
  );
  
  const availableSections = useMemo(() => 
    Array.from(new Set(students.map((s: any) => s.section).filter(Boolean))).sort(),
    [students]
  );

  const getInitials = (nameAr: string | null) => {
    if (!nameAr) return '?';
    const parts = String(nameAr).split(' ');
    return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : nameAr.substring(0, 2);
  };

  const handleStudentClick = (id: number) => {
    onSelectStudent(id);
    setTimeout(() => onContinue(), 350);
  };

  return (
    <div className="flex-1 flex flex-col pb-6">
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-5"
      >
        <h1 className="text-[1.75rem] font-extrabold text-gray-900 mb-1">{t.behaviorWizard.selectStudent}</h1>
        <p className="text-sm text-gray-500 font-medium">{t.behaviorWizard.tapStudentToContinue}</p>
      </motion.div>

      {/* Search + Scanner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex gap-2.5 mb-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.behaviorWizard.searchByNameOrId}
            className="w-full pl-10 pr-4 py-3 bg-white border-2 border-gray-200 rounded-2xl focus:border-indigo-400 focus:outline-none transition-colors text-[15px] placeholder:text-gray-400"
            disabled={isLoading}
          />
        </div>
        {onSwitchToScanner && (
          <button
            onClick={onSwitchToScanner}
            className="relative group flex-shrink-0"
          >
            <div className="absolute inset-0 rounded-2xl bg-indigo-300 translate-y-[3px]" />
            <div className="relative w-[50px] h-[50px] bg-indigo-500 rounded-2xl flex items-center justify-center group-active:translate-y-[2px] transition-transform">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </div>
          </button>
        )}
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="flex gap-2.5 mb-5"
      >
        <select
          value={selectedGrade}
          onChange={(e) => setSelectedGrade(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
          className="flex-1 px-3 py-2.5 bg-white border-2 border-gray-200 rounded-xl focus:border-indigo-400 focus:outline-none transition-colors text-sm font-semibold text-gray-700"
          disabled={isLoading}
        >
          <option value="all">{t.behaviorWizard.allGrades}</option>
          {availableGrades.map((g) => (
            <option key={g} value={g}>
              {t.behaviorWizard.grade} {g}{currentTeacherClass?.grade === g ? ` (${t.behaviorWizard.current})` : ''}
            </option>
          ))}
        </select>
        <select
          value={selectedSection}
          onChange={(e) => setSelectedSection(e.target.value)}
          className="flex-1 px-3 py-2.5 bg-white border-2 border-gray-200 rounded-xl focus:border-indigo-400 focus:outline-none transition-colors text-sm font-semibold text-gray-700"
          disabled={isLoading}
        >
          <option value="all">{t.behaviorWizard.allSections}</option>
          {availableSections.map((s) => (
            <option key={s} value={s}>
              {t.behaviorWizard.section} {s}{currentTeacherClass?.section === s ? ` (${t.behaviorWizard.current})` : ''}
            </option>
          ))}
        </select>
      </motion.div>

      {/* Error - No loading spinner, instant display */}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-5 text-center">
          <p className="text-red-600 font-bold mb-1">{t.behaviorWizard.failedToLoadStudents}</p>
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !error && filteredStudents.length === 0 && (
        <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center">
          <User className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-bold mb-1">{t.behaviorWizard.noStudentsFound}</p>
          <p className="text-gray-400 text-sm">{search ? t.behaviorWizard.tryDifferentSearch : t.behaviorWizard.noStudentsAvailable}</p>
        </div>
      )}

      {/* Student Grid */}
      {!isLoading && !error && filteredStudents.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 flex-1 overflow-y-auto pb-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <AnimatePresence mode="popLayout">
            {filteredStudents.map((student, index) => {
              const isSelected = selectedStudentId === student.id;
              const initials = getInitials(student?.full_name_ar);

              return (
                <motion.button
                  key={student.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: Math.min(index * 0.02, 0.2) }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleStudentClick(student.id)}
                  className="relative group"
                >
                  {/* 3D shadow */}
                  <div className={`absolute inset-0 rounded-2xl translate-y-[3px] ${
                    isSelected ? 'bg-indigo-300' : 'bg-gray-200'
                  }`} />
                  <div className={`relative rounded-2xl p-3.5 transition-all flex flex-col items-center text-center ${
                    isSelected
                      ? 'bg-indigo-500 text-white'
                      : 'bg-white border-2 border-gray-200 group-hover:border-indigo-300'
                  } group-active:translate-y-[2px]`}>
                    {/* Avatar */}
                    <div className="relative mb-2.5">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-600'
                      }`}>
                        {initials}
                      </div>
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center"
                        >
                          <Check className="w-3.5 h-3.5 text-indigo-500" strokeWidth={3} />
                        </motion.div>
                      )}
                    </div>
                    <p className={`font-bold text-[13px] leading-tight mb-0.5 line-clamp-2 ${isSelected ? 'text-white' : 'text-gray-900'}`} dir="rtl">
                      {student?.full_name_ar || student.full_name_en || 'Unknown'}
                    </p>
                    <p className={`text-[11px] font-medium ${isSelected ? 'text-white/80' : 'text-gray-400'}`}>
                      {student.grade}{student.section ? `-${student.section}` : ''}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
