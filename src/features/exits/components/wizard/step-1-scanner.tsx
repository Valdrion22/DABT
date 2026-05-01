'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, QrCode, Users, List, Zap } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { EmbeddedScanner } from '@/features/scanner/components/EmbeddedScanner';
import type { Database } from '@/lib/supabase/types';
import { useTranslation } from '@/lib/i18n';

type Student = Database['public']['Tables']['students']['Row'];

interface Step1ScannerProps {
  mode: 'single' | 'group';
  selectedIds: number[];
  onToggle: (id: number) => void;
  onContinue: () => void;
  onSwitchToList: () => void;
}

export function Step1Scanner({
  mode,
  selectedIds,
  onToggle,
  onContinue,
  onSwitchToList
}: Step1ScannerProps) {
  const { t } = useTranslation();
  const [scannedStudents, setScannedStudents] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastScanned, setLastScanned] = useState<Student | null>(null);

  useEffect(() => {
    async function fetchStudents() {
      try {
        const supabase = createClient();

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('school_id')
          .eq('id', user.id)
          .single<{ school_id: string }>();

        if (userError || !userData) throw new Error('User data not found');
        const schoolId = userData.school_id;
        if (!schoolId) throw new Error('School not found');

        const { data, error: studentsError } = await supabase
          .from('students')
          .select('*')
          .eq('school_id', schoolId)
          .order('full_name_ar', { ascending: true });

        if (studentsError) throw studentsError;

        setAllStudents(data || []);
      } catch (err) {
        console.error('Failed to fetch students:', err);
        setError(err instanceof Error ? err.message : 'Failed to load students');
      } finally {
        setIsLoading(false);
      }
    }

    fetchStudents();
  }, []);

  const handleScan = useCallback((qrData: string) => {
    const studentId = parseInt(qrData, 10);

    if (isNaN(studentId)) {
      console.warn('Invalid QR code data:', qrData);
      return;
    }

    const student = allStudents.find(s =>
      s.id === studentId
    );

    if (!student) {
      console.warn('Student not found:', studentId);
      return;
    }

    if (scannedStudents.some(s => s.id === student.id)) {
      return;
    }

    setScannedStudents(prev => [...prev, student]);
    setLastScanned(student);
    onToggle(student.id);

    // Clear last scanned toast after 2s
    setTimeout(() => setLastScanned(null), 2000);

    if (mode === 'single') {
      setTimeout(() => {
        onContinue();
      }, 800);
    }
  }, [allStudents, scannedStudents, onToggle, mode, onContinue]);

  const handleRemove = (studentId: number) => {
    setScannedStudents(prev => prev.filter(s => s.id !== studentId));
    onToggle(studentId);
  };

  const getInitials = (nameAr: string | null) => {
    if (!nameAr) return '؟';
    const parts = String(nameAr).split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return nameAr.substring(0, 2);
  };

  const scannedIds = new Set(scannedStudents.map(s => s.id.toString()));
  const canContinue = scannedStudents.length > 0;

  return (
    <div className="space-y-5 flex-1 flex flex-col pb-32">
      {/* Compact Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg flex-shrink-0"
        >
          <QrCode className="w-7 h-7 text-white" />
        </motion.div>
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-black text-gray-900">{t.wizard.scanStudents}</h2>
          <p className="text-sm text-gray-500">
            {mode === 'single'
              ? 'Point camera at QR code'
              : `${scannedStudents.length} student${scannedStudents.length !== 1 ? 's' : ''} scanned`
            }
          </p>
        </div>
        {/* Switch to List */}
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onSwitchToList}
          className="w-12 h-12 rounded-xl bg-white shadow-[0_3px_0_0_#E5E5E5] hover:shadow-[0_4px_0_0_#E5E5E5] hover:-translate-y-0.5 active:shadow-[0_1px_0_0_#E5E5E5] active:translate-y-0.5 transition-all flex items-center justify-center flex-shrink-0"
          title="Switch to List View"
        >
          <List className="w-5 h-5 text-gray-600" />
        </motion.button>
      </motion.div>

      {/* Scanner Viewport */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.15 }}
        className="relative rounded-3xl overflow-hidden shadow-[0_8px_0_0_rgba(0,0,0,0.08)] bg-gray-900"
      >
        {/* Scanner aspect ratio container */}
        <div className="relative w-full" style={{ aspectRatio: '1/1' }}>
          {!isLoading && !error && (
            <EmbeddedScanner
              mode="exit"
              scanType={mode === 'single' ? 'single' : 'multi'}
              onScan={handleScan}
              scannedIds={scannedIds}
              totalCount={0}
              presentCount={scannedStudents.length}
              locale="en"
              instructions={mode === 'single' ? 'Point camera at student QR code' : 'Scan multiple student QR codes'}
              accentColor="#A855F7"
              showCount={false}
              showInstructions={true}
              className="w-full h-full"
            />
          )}

          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-14 h-14 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-white/80 font-semibold text-sm">{t.wizard.initializingCamera}</p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                  <QrCode className="w-8 h-8 text-red-400" />
                </div>
                <p className="text-white font-bold text-lg mb-1">{t.wizard.cameraUnavailable}</p>
                <p className="text-sm text-white/60 mb-4">{error}</p>
                <button
                  onClick={onSwitchToList}
                  className="px-5 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-white text-sm font-semibold transition-colors"
                >
                  Use List View Instead
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Scan success toast overlay */}
        <AnimatePresence>
          {lastScanned && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-2xl p-3 flex items-center gap-3 shadow-xl"
            >
              <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 text-sm truncate" dir="rtl">
                  {lastScanned?.full_name_ar || lastScanned.full_name_en}
                </p>
                <p className="text-xs text-gray-500">
                  Grade {lastScanned.grade}{lastScanned.section ? `-${lastScanned.section}` : ''}
                </p>
              </div>
              <Zap className="w-5 h-5 text-green-500 flex-shrink-0" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Scanned Students List */}
      <AnimatePresence>
        {scannedStudents.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="bg-white rounded-2xl shadow-[0_4px_0_0_#E5E5E5] overflow-hidden"
          >
            {/* List Header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
              <Users className="w-5 h-5 text-purple-600" />
              <h3 className="font-bold text-gray-900 text-sm">Scanned</h3>
              <span className="ml-auto bg-purple-100 text-purple-700 px-2.5 py-0.5 rounded-full text-xs font-bold">
                {scannedStudents.length}
              </span>
            </div>

            {/* Student Chips */}
            <div className="p-4 space-y-2 max-h-[240px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <AnimatePresence mode="popLayout">
                {scannedStudents.map((student, index) => {
                  const initials = getInitials(student?.full_name_ar);
                  const gradeSection = `Grade ${student.grade}${student.section ? `-${student.section}` : ''}`;

                  return (
                    <motion.div
                      key={student.id}
                      layout
                      initial={{ opacity: 0, x: -20, scale: 0.9 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 20, scale: 0.9 }}
                      transition={{ delay: index * 0.03 }}
                      className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-purple-50 to-purple-100/50"
                    >
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm truncate" dir="rtl">
                          {student?.full_name_ar || student.full_name_en}
                        </p>
                        <p className="text-xs text-gray-500">{gradeSection}</p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleRemove(student.id)}
                        className="w-8 h-8 rounded-lg bg-white shadow-sm hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-colors text-gray-400 flex-shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </motion.button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continue Button - Fixed at bottom */}
      {mode === 'group' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="fixed bottom-0 left-0 right-0 px-4 z-50 bg-gradient-to-t from-white via-white to-transparent pt-4"
          style={{
            paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)',
          }}
        >
          <div className="max-w-3xl mx-auto">
            <motion.button
              onClick={onContinue}
              disabled={!canContinue}
              whileHover={canContinue ? { scale: 1.02, y: -2 } : {}}
              whileTap={canContinue ? { scale: 0.98 } : {}}
              className={`w-full py-5 rounded-2xl font-bold text-lg transition-all border-0 ${
                canContinue
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-[0_6px_0_0_#7E22CE] hover:shadow-[0_8px_0_0_#7E22CE] hover:-translate-y-0.5 active:shadow-[0_3px_0_0_#7E22CE] active:translate-y-0.5'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-[0_4px_0_0_#D1D5DB]'
              }`}
            >
              {canContinue
                ? `Continue with ${scannedStudents.length} student${scannedStudents.length > 1 ? 's' : ''}`
                : 'Scan at least one student'
              }
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
