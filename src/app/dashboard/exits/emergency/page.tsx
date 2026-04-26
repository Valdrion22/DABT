'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  Search, 
  X, 
  Check,
  ChevronRight,
  User
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { createClient } from '@/lib/supabase/client';

interface Student {
  id: number;
  name: string;
  grade: string;
  section: string;
}

export default function EmergencyExitPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        
        // Get current user's school
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        
        const { data: userData } = await supabase
          .from('users')
          .select('school_id')
          .eq('id', user.id)
          .single();
        
        if (!(userData as any)?.school_id) return;
        
        // Get students for the school
        const { data: roster, error } = await supabase
          .from('students')
          .select('id, full_name_en, full_name_ar, grade, section')
          .eq('school_id', (userData as any).school_id)
          .eq('is_active', true)
          .eq('is_deleted', false)
          .order('full_name_ar');
        
        if (error) throw error;
        
        const mapped: Student[] = (roster || []).map((s: any) => ({
          id: s.id,
          name: s.full_name_en || s?.full_name_ar,
          grade: String(s.grade),
          section: s.section,
        }));
        if (!cancelled) setStudents(mapped);
      } catch (e) {
        console.error('Failed to load students for emergency exit', e);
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
    return students.filter((s) =>
      s.name.toLowerCase().includes(q) ||
      s.grade.toLowerCase().includes(q) ||
      s.section.toLowerCase().includes(q)
    );
  }, [students, searchQuery]);

  const handleStudentToggle = (student: Student) => {
    setSelectedStudents(prev =>
      prev.find(s => s.id === student.id)
        ? prev.filter(s => s.id !== student.id)
        : [...prev, student]
    );
  };

  const handleSelectAll = () => {
    if (selectedStudents.length === filteredStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(filteredStudents);
    }
  };

  const handleEmergencyExit = async () => {
    setIsProcessing(true);
    
    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsProcessing(false);
    setIsComplete(true);

    // Trigger confetti
    const duration = 2000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: ['#EF4444', '#F87171', '#FCA5A5'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: ['#EF4444', '#F87171', '#FCA5A5'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();

    // Auto-redirect after 3 seconds
    setTimeout(() => {
      router.push('/dashboard/exits');
    }, 3000);
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full text-center space-y-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
            className="flex justify-center"
          >
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-2xl shadow-red-500/50">
                <Check className="w-16 h-16 text-white" strokeWidth={3} />
              </div>
              <motion.div
                className="absolute inset-0 rounded-full bg-red-500"
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            </div>
          </motion.div>

          <div className="space-y-3">
            <h1 className="text-4xl font-bold text-zinc-900">Emergency Exit Approved</h1>
            <p className="text-lg text-zinc-600">
              {selectedStudents.length} student{selectedStudents.length > 1 ? 's' : ''} authorized for immediate departure
            </p>
          </div>

          {/* Safety Message */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="p-6 bg-white border-2 border-zinc-200 rounded-3xl"
          >
            <p className="text-center text-zinc-700 leading-relaxed">
              {selectedStudents.length === 1 ? (
                <>
                  We hope <span className="font-semibold text-zinc-900">{selectedStudents[0].name}</span> stays safe
                </>
              ) : selectedStudents.length === 2 ? (
                <>
                  We hope <span className="font-semibold text-zinc-900">{selectedStudents[0].name}</span> and{' '}
                  <span className="font-semibold text-zinc-900">{selectedStudents[1].name}</span> stay safe
                </>
              ) : (
                <>
                  We hope{' '}
                  {selectedStudents.slice(0, -1).map((student, index) => (
                    <span key={student.id}>
                      <span className="font-semibold text-zinc-900">{student.name}</span>
                      {index < selectedStudents.length - 2 ? ', ' : ''}
                    </span>
                  ))}{' '}
                  and <span className="font-semibold text-zinc-900">{selectedStudents[selectedStudents.length - 1].name}</span> stay safe
                </>
              )}
            </p>
          </motion.div>

          <div className="p-6 bg-red-50 border-2 border-red-200 rounded-3xl">
            <div className="flex items-center justify-center gap-2 text-red-900 mb-3">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-semibold">Emergency Protocol Active</span>
            </div>
            <p className="text-sm text-red-700">
              All safety protocols bypassed. Details can be updated later in the system.
            </p>
          </div>

          <div className="text-sm text-zinc-500">
            Redirecting to exits dashboard...
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-red-50 via-white to-red-50/30 overflow-x-hidden">
      {/* Floating Header */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-4xl px-4 sm:px-6">
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-gradient-to-r from-red-600 via-red-600 to-red-700 rounded-3xl shadow-2xl shadow-red-900/30 border border-red-700/50"
        >
          <div className="px-6 py-4 flex items-center justify-between text-white">
            <button
              onClick={() => router.push('/dashboard/exits')}
              className="w-11 h-11 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all hover:scale-105 active:scale-95 backdrop-blur-sm"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <AlertTriangle className="w-6 h-6" />
              </motion.div>
              <div className="text-center">
                <div className="text-lg font-bold">Emergency Exit</div>
                <div className="text-xs text-red-100 font-medium">Bypass all forms</div>
              </div>
            </div>
            
            <div className="w-11" />
          </div>
        </motion.div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Warning Banner */}
          <div className="p-6 bg-red-100 border-2 border-red-300 rounded-3xl">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-8 h-8 text-red-600 flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-bold text-red-900 mb-2">Emergency Protocol</h2>
                <p className="text-red-800 leading-relaxed">
                  This bypasses all standard exit procedures. Use only in genuine emergencies. 
                  Select students and approve immediately. Details can be logged later.
                </p>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by name, grade, or section..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border-2 border-zinc-200 focus:border-red-500 focus:outline-none transition-colors text-zinc-900 placeholder:text-zinc-400 text-lg"
              autoFocus
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-zinc-200 hover:bg-zinc-300 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-zinc-600" />
              </button>
            )}
          </div>

          {/* Select All */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-zinc-600">
              {selectedStudents.length} of {filteredStudents.length} selected
            </div>
            <button
              onClick={handleSelectAll}
              className="text-sm font-semibold text-red-600 hover:text-red-700"
            >
              {selectedStudents.length === filteredStudents.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          {/* Student List */}
          <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {filteredStudents.length === 0 ? (
              <div className="text-center py-12">
                <User className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                <p className="text-zinc-500">No students found</p>
              </div>
            ) : (
              filteredStudents.map((student, index) => {
                const isSelected = selectedStudents.find(s => s.id === student.id);
                
                return (
                  <motion.button
                    key={student.id}
                    onClick={() => handleStudentToggle(student)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${
                      isSelected
                        ? 'bg-red-50 border-2 border-red-500 shadow-lg shadow-red-500/10'
                        : 'bg-white border-2 border-zinc-200 hover:border-zinc-300 hover:shadow-md'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold ${
                      isSelected
                        ? 'bg-red-500 text-white'
                        : 'bg-zinc-100 text-zinc-600'
                    }`}>
                      {student.name.charAt(0)}
                    </div>
                    
                    <div className="flex-1 text-left">
                      <div className="font-semibold text-zinc-900">{student.name}</div>
                      <div className="text-sm text-zinc-500">Grade {student.grade} - Section {student.section}</div>
                    </div>
                    
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center"
                      >
                        <Check className="w-5 h-5 text-white" strokeWidth={3} />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })
            )}
          </div>
        </motion.div>
      </div>

      {/* Floating Footer */}
      <AnimatePresence>
        {selectedStudents.length > 0 && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-4xl px-4 sm:px-6">
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-zinc-900/10 border border-zinc-200/50 p-4"
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedStudents([])}
                  className="px-6 py-3.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 font-semibold text-zinc-700 transition-all hover:scale-105 active:scale-95"
                >
                  Clear
                </button>
                
                <button
                  onClick={handleEmergencyExit}
                  disabled={isProcessing}
                  className={`flex-1 py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-3 ${
                    isProcessing
                      ? 'bg-zinc-400 text-white cursor-not-allowed'
                      : 'bg-gradient-to-r from-red-600 via-red-600 to-red-700 bg-[length:200%_100%] text-white shadow-xl shadow-red-500/40 hover:shadow-2xl hover:shadow-red-500/50 hover:scale-[1.02] active:scale-[0.98]'
                  }`}
                  style={!isProcessing ? { animation: 'gradient-shift 3s ease infinite' } : {}}
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-6 h-6" />
                      Approve Emergency Exit ({selectedStudents.length})
                      <ChevronRight className="w-6 h-6" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
