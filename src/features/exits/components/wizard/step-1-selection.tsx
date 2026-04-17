'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, ChevronRight, QrCode, List } from 'lucide-react';
import { apiService } from '@/lib/services/api.service';
import { EmbeddedScanner } from '@/features/scanner/components/EmbeddedScanner';
import type { ScanType } from '@/features/scanner/lib/mode-config';

interface Student {
  id: number;
  name: string;
  grade: string;
  section: string;
  avatar?: string;
}

interface Props {
  mode: 'single' | 'group';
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

export function ExitWizardStep1({ mode, onComplete, onBack }: Props) {
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [selectionMode, setSelectionMode] = useState<'list' | 'scan'>('list');
  const [scanType, setScanType] = useState<ScanType>('single');
  const [scannedIds, setScannedIds] = useState<Set<string>>(new Set());

  // Determine scan type based on mode and selection count
  useEffect(() => {
    if (mode === 'single' || (selectedStudents.length === 1 && mode === 'group')) {
      setScanType('single');
    } else {
      setScanType('multi');
    }
  }, [mode, selectedStudents.length]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // TODO: Replace with actual school UUID from user session
        const roster = await apiService.getStudents('00000000-0000-0000-0000-000000000001');
        const mapped: Student[] = roster.map((s) => ({
          id: s.id,
          name: s.full_name_en || s.full_name_ar,
          grade: String(s.grade),
          section: s.section,
        }));
        if (!cancelled) setStudents(mapped);
      } catch (e) {
        console.error('Failed to load students for exit wizard', e);
        if (!cancelled) setStudents([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => s.name.toLowerCase().includes(q) || s.grade.toLowerCase().includes(q));
  }, [students, searchQuery]);

  const handleStudentToggle = (student: Student) => {
    if (mode === 'single') {
      setSelectedStudents([student]);
    } else {
      setSelectedStudents(prev =>
        prev.find(s => s.id === student.id)
          ? prev.filter(s => s.id !== student.id)
          : [...prev, student]
      );
    }
  };

  const handleScan = useCallback((data: string) => {
    // Find student by QR code data (assuming data is student ID)
    const student = students.find(s => s.id.toString() === data);
    if (student && !selectedStudents.find(s => s.id === student.id)) {
      if (mode === 'single') {
        setSelectedStudents([student]);
        setScannedIds(new Set([data]));
      } else {
        setSelectedStudents(prev => [...prev, student]);
        setScannedIds(prev => new Set(prev).add(data));
      }
    }
  }, [students, selectedStudents, mode]);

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
                  {mode === 'single' ? 'Scan Student' : 'Scan Students'}
                </h1>
                <div className="w-10" />
              </div>
            </div>

            {/* Scanner */}
            <EmbeddedScanner
              mode="exit"
              scanType={scanType}
              onScan={handleScan}
              scannedIds={scannedIds}
              totalCount={students.length}
              presentCount={selectedStudents.length}
              locale="en"
              instructions={
                mode === 'single'
                  ? 'Scan student QR code for exit'
                  : `Scan student QR codes (${selectedStudents.length} selected)`
              }
              accentColor="#FF9600"
              className="h-screen"
            />

            {/* Dock */}
            <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/80 to-transparent p-4">
              <div className="space-y-3">
                {/* Mode Toggle (only for group) */}
                {mode === 'group' && selectedStudents.length > 1 && (
                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={() => setScanType('single')}
                      className={`px-6 py-2 rounded-full font-medium transition-all ${
                        scanType === 'single'
                          ? 'bg-white text-black'
                          : 'bg-white/20 text-white hover:bg-white/30'
                      }`}
                    >
                      Single
                    </button>
                    <button
                      onClick={() => setScanType('multi')}
                      className={`px-6 py-2 rounded-full font-medium transition-all ${
                        scanType === 'multi'
                          ? 'bg-white text-black'
                          : 'bg-white/20 text-white hover:bg-white/30'
                      }`}
                    >
                      Multi
                    </button>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setSelectionMode('list')}
                    className="flex-1 py-3 rounded-2xl bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white font-medium transition-all"
                  >
                    <List className="w-5 h-5 inline-block mr-2" />
                    Switch to List ({selectedStudents.length})
                  </button>
                  <button
                    onClick={() => onComplete(selectedStudents)}
                    disabled={selectedStudents.length === 0}
                    className={`px-8 py-3 rounded-2xl font-bold transition-all ${
                      selectedStudents.length > 0
                        ? 'bg-orange-500 hover:bg-orange-600 text-white'
                        : 'bg-white/10 text-white/50 cursor-not-allowed'
                    }`}
                  >
                    Continue
                  </button>
                </div>
              </div>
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
                  {mode === 'single' ? '👤 Single' : '👥 Group'} Exit
                </div>
                <div className="text-xs text-zinc-500 font-medium">Step 1 of 3</div>
              </div>
              
              <button
                onClick={() => setSelectionMode('scan')}
                className="w-11 h-11 rounded-2xl bg-orange-100 hover:bg-orange-200 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
              >
                <QrCode className="w-5 h-5 text-orange-700" />
              </button>
            </div>
            
            {/* Progress Bar */}
            <div className="h-1.5 bg-zinc-100">
              <motion.div
                className="h-full bg-gradient-to-r from-purple-500 via-purple-600 to-purple-500 bg-[length:200%_100%]"
                initial={{ width: '0%', backgroundPosition: '0% 50%' }}
                animate={{ 
                  width: '33.33%',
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-zinc-900">
              {mode === 'single' ? 'Select student' : 'Select students'}
            </h1>
            <p className="text-zinc-600">
              {mode === 'single' 
                ? 'Choose the student who is exiting'
                : 'Choose all students who are exiting together'
              }
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by name..."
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

          {/* Student List - Unified Design */}
          <div className="space-y-3">
            {filteredStudents.map((student, index) => {
              const isSelected = selectedStudents.find(s => s.id === student.id);
              const colors = AVATAR_COLORS[index % AVATAR_COLORS.length];
              
              return (
                <motion.button
                  key={student.id}
                  onClick={() => handleStudentToggle(student)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${
                    isSelected
                      ? 'bg-purple-50 border-2 border-purple-500 shadow-xl shadow-purple-500/20'
                      : 'bg-white border-2 border-zinc-200 hover:border-zinc-300 hover:shadow-lg'
                  }`}
                >
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm"
                      style={{ 
                        backgroundColor: isSelected ? '#A855F7' : colors.bg, 
                        color: isSelected ? '#FFFFFF' : colors.text 
                      }}
                    >
                      {student.name.charAt(0)}
                    </div>
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center"
                      >
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </motion.div>
                    )}
                  </div>

                  {/* Student Info */}
                  <div className="flex-1 text-left min-w-0">
                    <div className="font-semibold text-zinc-900 truncate">{student.name}</div>
                    <div className="text-sm text-zinc-500">Grade {student.grade} - Section {student.section}</div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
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
              onClick={() => onComplete(selectedStudents)}
              disabled={!canProceed}
              className={`flex-1 py-3.5 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 ${
                canProceed
                  ? 'bg-gradient-to-r from-purple-500 via-purple-600 to-purple-500 bg-[length:200%_100%] text-white shadow-xl shadow-purple-500/40 hover:shadow-2xl hover:shadow-purple-500/50 hover:scale-[1.02] active:scale-[0.98]'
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
