'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, QrCode, List, Zap } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { EmbeddedScanner } from '@/features/scanner/components/EmbeddedScanner';
import type { Database } from '@/lib/supabase/types';

type Student = Database['public']['Tables']['students']['Row'];

interface Step1ScannerProps {
  selectedStudentId: number | null;
  onSelectStudent: (id: number) => void;
  onContinue: () => void;
  onSwitchToList: () => void;
}

export function Step1Scanner({
  selectedStudentId,
  onSelectStudent,
  onContinue,
  onSwitchToList
}: Step1ScannerProps) {
  const [scannedStudent, setScannedStudent] = useState<Student | null>(null);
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

    const student = allStudents.find(s => s.id === studentId);

    if (!student) {
      console.warn('Student not found:', studentId);
      return;
    }

    setScannedStudent(student);
    setLastScanned(student);
    onSelectStudent(student.id);

    setTimeout(() => setLastScanned(null), 2000);

    setTimeout(() => {
      onContinue();
    }, 800);
  }, [allStudents, onSelectStudent, onContinue]);

  const getInitials = (nameAr: string | null) => {
    if (!nameAr) return '؟';
    const parts = nameAr.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return nameAr.substring(0, 2);
  };

  const scannedIds = scannedStudent ? new Set([scannedStudent.id.toString()]) : new Set<string>();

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
          className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg flex-shrink-0"
        >
          <QrCode className="w-7 h-7 text-white" />
        </motion.div>
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-black text-gray-900">Scan Student</h2>
          <p className="text-sm text-gray-500">Point camera at QR code</p>
        </div>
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
        <div className="relative w-full" style={{ aspectRatio: '1/1' }}>
          {!isLoading && !error && (
            <EmbeddedScanner
              mode="behavior"
              scanType="single"
              onScan={handleScan}
              scannedIds={scannedIds}
              totalCount={0}
              presentCount={scannedStudent ? 1 : 0}
              locale="en"
              instructions="Point camera at student QR code"
              accentColor="#6366F1"
              showCount={false}
              showInstructions={true}
              className="w-full h-full"
            />
          )}

          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-14 h-14 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-white/80 font-semibold text-sm">Initializing camera...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                  <QrCode className="w-8 h-8 text-red-400" />
                </div>
                <p className="text-white font-bold text-lg mb-1">Camera Unavailable</p>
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
                  {lastScanned.full_name_ar || lastScanned.full_name_en}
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

      {/* Scanned Student Display */}
      <AnimatePresence>
        {scannedStudent && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="bg-white rounded-2xl shadow-[0_4px_0_0_#E5E5E5] p-5"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                {getInitials(scannedStudent.full_name_ar)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 text-lg truncate" dir="rtl">
                  {scannedStudent.full_name_ar || scannedStudent.full_name_en}
                </p>
                <p className="text-sm text-gray-500">
                  Grade {scannedStudent.grade}{scannedStudent.section ? `-${scannedStudent.section}` : ''}
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500 flex-shrink-0" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
