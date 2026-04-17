'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {   X, Search, Star, AlertTriangle,  ChevronRight, QrCode, List } from 'lucide-react';
import { apiService } from '@/lib/services/api.service';
import { calculateBehaviorSummary } from '@/lib/services/behavior-summary.service';
import { StudentDetailSheet } from './student-detail-sheet';
import { useAuth } from '@/lib/contexts/auth-context';
import { EmbeddedScanner } from '@/features/scanner/components/EmbeddedScanner';
import type { Database } from '@/lib/supabase/types';
import { useTranslation, useLanguage } from '@/lib/i18n-stub';

type BehaviorIncident = Database['public']['Tables']['behavior_incidents']['Row'];

// Adapter to convert BehaviorIncident to the format expected by calculateBehaviorSummary
function adaptIncidentForSummary(incident: BehaviorIncident) {
  return {
    id: incident.id,
    incident_type: incident.violation_type,
    incident_time: incident.timestamp,
    severity_level: incident.severity_level,
  };
}

interface Student {
  id: number;
  name: string;
  nameAr: string;
  grade: string;
  section: string;
}

interface Props {
  behaviorType: 'positive' | 'negative';
  onComplete: (students: Student[]) => void;
  onBack: () => void;
}

const AVATAR_COLORS = [
  { bg: '#EDE9FF', text: '#6C5CE7' },
  { bg: '#FFF0EC', text: '#FF7043' },
  { bg: '#E0FAF4', text: '#00B894' },
  { bg: '#FFF3E0', text: '#FFA726' },
  { bg: '#FEF2F2', text: '#EF4444' },
  { bg: '#F0EEF9', text: '#4834C6' },
];

export function BehaviorWizardStep1({ behaviorType, onComplete, onBack }: Props) {
  const { session } = useAuth();
    const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [incidents, setIncidents] = useState<BehaviorIncident[]>([]);
  const [detailSheetStudent, setDetailSheetStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectionMode, setSelectionMode] = useState<'list' | 'scan'>('list');
  const [scannedIds, setScannedIds] = useState<Set<string>>(new Set());

  // Fetch students and incidents using proper data provider
  useEffect(() => {
    let cancelled = false;
    
    const fetchData = async () => {
      if (!session?.schoolId) {
        setStudents([]);
        setIncidents([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const [roster, behaviorIncidents] = await Promise.all([
          apiService.getStudents(session.schoolId),
          apiService.getRecentIncidents(session.schoolId, 1000),
        ]);

        if (!cancelled) {
          const mapped: Student[] = roster.map((s) => ({
            id: s.id,
            name: s.full_name_en || s.full_name_ar,
            nameAr: s.full_name_ar,
            grade: String(s.grade),
            section: s.section
          }));
          setStudents(mapped);
          setIncidents(behaviorIncidents as any);
        }
      } catch (e) {
        console.error('Failed to load students for behavior wizard', e);
        if (!cancelled) {
          setStudents([]);
          setIncidents([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [session?.schoolId]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      s.name.toLowerCase().includes(q) ||
      s.nameAr.includes(searchQuery) ||
      s.grade.includes(searchQuery)
    );
  }, [students, searchQuery]);

  const handleStudentToggle = (student: Student) => {
    setSelectedStudents(prev => {
      const isSelected = prev.some(s => s.id === student.id);
      if (isSelected) {
        return prev.filter(s => s.id !== student.id);
      } else {
        return [...prev, student];
      }
    });
  };

  const handleScan = useCallback((data: string) => {
    // Find student by QR code data (assuming data is student ID)
    const student = students.find(s => s.id.toString() === data);
    if (student && !selectedStudents.find(s => s.id === student.id)) {
      setSelectedStudents([student]);
      setScannedIds(new Set([data]));
      // Auto-proceed after scan
      setTimeout(() => {
        onComplete([student]);
      }, 500);
    }
  }, [students, selectedStudents, onComplete]);

  const canProceed = selectedStudents.length > 0;

  return (
    <>
      {/* Scanner Mode */}
      <AnimatePresence>
        {selectionMode === 'scan' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black"
          >
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent p-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setSelectionMode('list')}
                  className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
                <h1 className="text-lg font-bold text-white">
                  Scan Student for Behavior
                </h1>
                <div className="w-10" />
              </div>
            </div>

            {/* Scanner */}
            <EmbeddedScanner
              mode="behavior"
              scanType="single"
              onScan={handleScan}
              scannedIds={scannedIds}
              locale="en"
              instructions="Scan student QR code to record behavior"
              accentColor={behaviorType === 'positive' ? '#10B981' : '#EF4444'}
              showCount={false}
              className="h-screen"
            />

            {/* Dock */}
            <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/80 to-transparent p-4">
              <button
                onClick={() => setSelectionMode('list')}
                className="w-full py-3 rounded-2xl bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white font-medium transition-all"
              >
                <List className="w-5 h-5 inline-block mr-2" />
                Switch to List
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List Mode */}
      <div className="h-screen bg-gradient-to-br from-zinc-50 via-white to-purple-50/30 overflow-hidden">
        {/* Floating Header */}
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-6">
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-zinc-900/10 border border-zinc-200/50 overflow-hidden"
          >
            <div className="px-6 py-4 flex items-center justify-between">
              <button
                onClick={onBack}
                className="w-11 h-11 rounded-2xl bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
              >
                <X className="w-5 h-5 text-zinc-700" />
              </button>
              <div className="text-center">
                <div className="text-sm font-semibold text-zinc-900">
                  {behaviorType === 'positive' ? '⭐ Positive' : '⚠️ Negative'} Behavior
                </div>
                <div className="text-xs text-zinc-500 font-medium">Step 1 of 4</div>
              </div>
              <button
                onClick={() => setSelectionMode('scan')}
                className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 ${
                  behaviorType === 'positive' 
                    ? 'bg-green-100 hover:bg-green-200' 
                    : 'bg-red-100 hover:bg-red-200'
                }`}
              >
                <QrCode className={`w-5 h-5 ${behaviorType === 'positive' ? 'text-green-700' : 'text-red-700'}`} />
              </button>
            </div>
            {/* Progress Bar */}
            <div className="h-1.5 bg-zinc-100">
              <motion.div
                className="h-full bg-gradient-to-r from-purple-500 via-purple-600 to-purple-500 bg-[length:200%_100%]"
                initial={{ width: '0%', backgroundPosition: '0% 50%' }}
                animate={{ 
                  width: '25%',
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                }}
                transition={{ 
                  width: { duration: 0.5, ease: 'easeOut' },
                  backgroundPosition: { duration: 3, repeat: Infinity, ease: 'linear' }
                }}
              />
            </div>
          </motion.div>
        </div>

      {/* Scrollable Content */}
      <div className="pt-32 pb-32 px-6 max-w-2xl mx-auto overflow-y-auto scrollbar-hide" style={{ maxHeight: 'calc(100vh - 8rem)' }}>
        <div className="max-w-2xl mx-auto px-4 md:px-6 py-4 md:py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
            suppressHydrationWarning
          >
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-zinc-900">{t('wizard.selectStudents')}</h1>
              <p className="text-zinc-600">
                {behaviorType === 'positive' 
                  ? t('wizard.whoDidGreat')
                  : t('wizard.whoNeedsAttention')
                }
              </p>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="text"
                placeholder={t('search.searchByName')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border-2 border-zinc-200 focus:border-purple-500 focus:outline-none transition-all text-zinc-900 placeholder:text-zinc-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4 text-zinc-600" />
                </button>
              )}
            </div>

            {/* Student Grid - Unified Design */}
            <div className="space-y-3">
              {isLoading ? (
                <div className="text-center py-8 text-slate-400">{t('search.loadingStudents')}</div>
              ) : filteredStudents.length === 0 ? (
                <div className="text-center py-8 text-slate-400">{t('search.noStudentsFound')}</div>
              ) : (
                filteredStudents.map((student, index) => {
                  const isSelected = selectedStudents.some(s => s.id === student.id);
                  const colors = AVATAR_COLORS[index % AVATAR_COLORS.length];
                  
                  // Calculate behavior summary from incidents
                  const studentIncidents = incidents.filter(i => i.student_id === student.id);
                  const adaptedIncidents = studentIncidents.map(adaptIncidentForSummary);
                  const behaviorData = calculateBehaviorSummary(adaptedIncidents);
                  const totalStars = behaviorData.total_stars;
                  const totalFaults = behaviorData.total_faults;
                  
                  return (
                    <motion.button
                      key={student.id}
                      onClick={() => handleStudentToggle(student)}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${
                        isSelected
                          ? behaviorType === 'positive'
                            ? 'bg-green-50 border-2 border-green-500 shadow-xl shadow-green-500/20'
                            : 'bg-red-50 border-2 border-red-500 shadow-xl shadow-red-500/20'
                          : 'bg-white border-2 border-zinc-200 hover:border-zinc-300 hover:shadow-lg'
                      }`}
                    >
                      {/* Avatar */}
                      <div className="relative flex-shrink-0">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm"
                          style={{ 
                            backgroundColor: isSelected 
                              ? (behaviorType === 'positive' ? '#10B981' : '#EF4444')
                              : colors.bg, 
                            color: isSelected ? '#FFFFFF' : colors.text 
                          }}
                        >
                          {student.nameAr.charAt(0)}{student.nameAr.charAt(student.nameAr.indexOf(' ') + 1)}
                        </div>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center ${
                              behaviorType === 'positive' ? 'bg-green-500' : 'bg-red-500'
                            }`}
                          >
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </motion.div>
                        )}
                      </div>

                      {/* Student Info */}
                      <div className="flex-1 text-left min-w-0">
                        <div className="font-semibold text-zinc-900 truncate" dir="rtl">
                          {student.nameAr}
                        </div>
                        <div className="text-sm text-zinc-500">
                          Grade {student.grade}-{student.section}
                        </div>
                      </div>

                      {/* Behavior Indicators */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {totalStars > 0 && (
                          <div className="flex items-center gap-0.5 px-2 py-1 rounded-full bg-green-100">
                            <Star className="w-3.5 h-3.5 text-green-600 fill-green-600" />
                            <span className="text-xs font-bold text-green-700">{totalStars}</span>
                          </div>
                        )}
                        {totalFaults > 0 && (
                          <div className="flex items-center gap-0.5 px-2 py-1 rounded-full bg-orange-100">
                            <AlertTriangle className="w-3.5 h-3.5 text-orange-600 fill-orange-600" />
                            <span className="text-xs font-bold text-orange-700">{totalFaults}</span>
                          </div>
                        )}
                      </div>
                    </motion.button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Floating Footer */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-6">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-zinc-900/10 border border-zinc-200/50 p-4"
        >
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="px-6 py-3.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 font-semibold text-zinc-700 transition-all hover:scale-105 active:scale-95"
            >
              Back
            </button>
            
            <button
              onClick={() => selectedStudents.length > 0 && onComplete(selectedStudents)}
              disabled={!canProceed}
              className={`flex-1 py-3.5 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${
                canProceed
                  ? behaviorType === 'positive'
                    ? 'bg-gradient-to-r from-green-500 via-green-600 to-green-500 bg-[length:200%_100%] text-white shadow-xl shadow-green-500/40 hover:shadow-2xl hover:shadow-green-500/50 hover:scale-[1.02] active:scale-[0.98]'
                    : 'bg-gradient-to-r from-red-500 via-red-600 to-red-500 bg-[length:200%_100%] text-white shadow-xl shadow-red-500/40 hover:shadow-2xl hover:shadow-red-500/50 hover:scale-[1.02] active:scale-[0.98]'
                  : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
              }`}
              style={canProceed ? { animation: 'gradient-shift 3s ease infinite' } : {}}
            >
              Continue ({selectedStudents.length})
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Student Detail Sheet */}
      {detailSheetStudent && (
        <StudentDetailSheet
          isOpen={!!detailSheetStudent}
          onClose={() => setDetailSheetStudent(null)}
          student={detailSheetStudent}
          stars={calculateBehaviorSummary(
            incidents.filter(i => i.student_id === detailSheetStudent.id).map(adaptIncidentForSummary)
          ).stars as any}
          faults={calculateBehaviorSummary(
            incidents.filter(i => i.student_id === detailSheetStudent.id).map(adaptIncidentForSummary)
          ).faults as any}
        />
      )}

      <style jsx global>{`
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
      `}</style>
    </div>
    </>
  );
}
