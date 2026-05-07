'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flag, 
  LogOut, 
  AlertTriangle,
  CheckCircle2,
  Clock,
  X
} from 'lucide-react';
import type { Database } from '@/types/database.types';

type Student = Database['public']['Tables']['students']['Row'];
type BehaviorIncident = Database['public']['Tables']['behavior_incidents']['Row'];
type ExitRequest = Database['public']['Tables']['exit_requests']['Row'];

interface StudentProfileViewProps {
  studentId: number;
  schoolId: string;
  onClose: () => void;
}

export function StudentProfileView({ studentId, schoolId, onClose }: StudentProfileViewProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'behavior' | 'exits'>('overview');

  // Fetch student data
  const { data: student, isLoading: loadingStudent } = useQuery({
    queryKey: ['student-profile', studentId],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('id', studentId)
        .eq('school_id', schoolId)
        .single();
      
      if (error) throw error;
      return data as Student;
    },
  });

  // Fetch behavior incidents
  const { data: behaviors = [], isLoading: loadingBehaviors } = useQuery({
    queryKey: ['student-behaviors', studentId],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('behavior_records')
        .select('*')
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .order('incident_time', { ascending: false })
        .limit(20);
      
      if (error) throw error;
      return data as BehaviorIncident[];
    },
  });

  // Fetch exit requests
  const { data: exits = [], isLoading: loadingExits } = useQuery({
    queryKey: ['student-exits', studentId],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('exit_requests')
        .select('*')
        .eq('student_id', studentId)
        .eq('school_id', schoolId)
        .order('requested_at', { ascending: false })
        .limit(20);
      
      if (error) throw error;
      return data as ExitRequest[];
    },
  });

  const isLoading = loadingStudent || loadingBehaviors || loadingExits;

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center">
        <div className="bg-white rounded-3xl p-8 shadow-2xl">
          <div className="animate-spin w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full mx-auto" />
          <p className="text-slate-600 mt-4">Loading student profile...</p>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center">
        <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-md">
          <AlertTriangle className="w-12 h-12 text-orange-500 mx-auto mb-4" />
          <p className="text-slate-900 font-bold text-xl mb-2">Student Not Found</p>
          <p className="text-slate-600 mb-6">Unable to load student profile.</p>
          <button
            onClick={onClose}
            className="w-full px-6 py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const nameParts = student.full_name_ar?.split(' ') || ['غير', 'معروف'];
  const initials = nameParts.length >= 2 ? `${nameParts[0][0]}${nameParts[1][0]}` : nameParts[0].substring(0, 2);

  const positiveBehaviors = behaviors.filter(b => b.type === 'positive').length;
  const negativeBehaviors = behaviors.filter(b => b.type === 'negative').length;
  const level3Behaviors = behaviors.filter(b => b.severity_level === 'level_3').length;

  const activeExits = exits.filter(e => e.status === 'approved' || e.status === 'overdue').length;
  const completedExits = exits.filter(e => e.status === 'returned').length;
  const overdueExits = exits.filter(e => e.status === 'overdue').length;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-br from-purple-600 to-indigo-600 p-8 relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>

            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-lg">
                <span className="text-4xl font-bold text-white">{initials}</span>
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">{student.full_name_ar}</h2>
                <p className="text-white/80 text-lg">{student.full_name_en}</p>
                <div className="flex items-center gap-4 mt-3">
                  <span className="px-3 py-1 rounded-full bg-white/20 text-white text-sm font-semibold">
                    Grade {student.grade}/{student.section}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/20 text-white text-sm font-semibold">
                    ID: {student.student_id_number}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 p-4 bg-slate-50 border-b border-slate-200">
            {(['overview', 'behavior', 'exits'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
                  activeTab === tab
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab === 'overview' && 'Overview'}
                {tab === 'behavior' && `Behavior (${behaviors.length})`}
                {tab === 'exits' && `Exits (${exits.length})`}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-300px)]">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-green-50 border-2 border-green-200">
                  <CheckCircle2 className="w-8 h-8 text-green-600 mb-2" />
                  <div className="text-3xl font-bold text-green-900">{positiveBehaviors}</div>
                  <div className="text-sm text-green-700">Positive Behaviors</div>
                </div>
                <div className="p-4 rounded-2xl bg-orange-50 border-2 border-orange-200">
                  <Flag className="w-8 h-8 text-orange-600 mb-2" />
                  <div className="text-3xl font-bold text-orange-900">{negativeBehaviors}</div>
                  <div className="text-sm text-orange-700">Negative Behaviors</div>
                </div>
                <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-200">
                  <AlertTriangle className="w-8 h-8 text-red-600 mb-2" />
                  <div className="text-3xl font-bold text-red-900">{level3Behaviors}</div>
                  <div className="text-sm text-red-700">Level 3 Incidents</div>
                </div>
                <div className="p-4 rounded-2xl bg-blue-50 border-2 border-blue-200">
                  <LogOut className="w-8 h-8 text-blue-600 mb-2" />
                  <div className="text-3xl font-bold text-blue-900">{activeExits}</div>
                  <div className="text-sm text-blue-700">Active Exits</div>
                </div>
                <div className="p-4 rounded-2xl bg-purple-50 border-2 border-purple-200">
                  <CheckCircle2 className="w-8 h-8 text-purple-600 mb-2" />
                  <div className="text-3xl font-bold text-purple-900">{completedExits}</div>
                  <div className="text-sm text-purple-700">Completed Exits</div>
                </div>
                {overdueExits > 0 && (
                  <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-200 animate-pulse">
                    <Clock className="w-8 h-8 text-red-600 mb-2" />
                    <div className="text-3xl font-bold text-red-900">{overdueExits}</div>
                    <div className="text-sm text-red-700">Overdue Exits</div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'behavior' && (
              <div className="space-y-3">
                {behaviors.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <Flag className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p>No behavior incidents recorded</p>
                  </div>
                ) : (
                  behaviors.map((behavior) => (
                    <div
                      key={behavior.id}
                      className={`p-4 rounded-2xl border-2 ${
                        behavior.type === 'positive'
                          ? 'bg-green-50 border-green-200'
                          : behavior.severity_level === 'level_3'
                          ? 'bg-red-50 border-red-200'
                          : 'bg-orange-50 border-orange-200'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Flag
                            className={`w-5 h-5 ${
                              behavior.type === 'positive'
                                ? 'text-green-600'
                                : behavior.severity_level === 'level_3'
                                ? 'text-red-600'
                                : 'text-orange-600'
                            }`}
                          />
                          <span className="font-bold text-slate-900">
                            {behavior.incident_type.replace(/_/g, ' ').toUpperCase()}
                          </span>
                        </div>
                        <span className="text-xs text-slate-600">
                          {new Date(behavior.incident_time).toLocaleDateString('ar-SA')}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700">{behavior.description}</p>
                      {behavior.severity_level === 'level_3' && (
                        <div className="mt-2 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold inline-block">
                          LEVEL 3 - OFFICE REFERRAL
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'exits' && (
              <div className="space-y-3">
                {exits.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <LogOut className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p>No exit requests recorded</p>
                  </div>
                ) : (
                  exits.map((exit) => (
                    <div
                      key={exit.id}
                      className={`p-4 rounded-2xl border-2 ${
                        exit.status === 'overdue'
                          ? 'bg-red-50 border-red-200'
                          : exit.status === 'approved'
                          ? 'bg-blue-50 border-blue-200'
                          : exit.status === 'returned'
                          ? 'bg-green-50 border-green-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <LogOut
                            className={`w-5 h-5 ${
                              exit.status === 'overdue'
                                ? 'text-red-600'
                                : exit.status === 'approved'
                                ? 'text-blue-600'
                                : exit.status === 'returned'
                                ? 'text-green-600'
                                : 'text-slate-600'
                            }`}
                          />
                          <span className="font-bold text-slate-900">
                            {exit.destination_id?.toUpperCase() || 'UNKNOWN'}
                          </span>
                        </div>
                        <span className="text-xs text-slate-600">
                          {new Date(exit.requested_at || '').toLocaleDateString('ar-SA')}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-700">
                        <span>Duration: {exit.expected_duration_minutes}min</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                          exit.status === 'overdue'
                            ? 'bg-red-100 text-red-700'
                            : exit.status === 'approved'
                            ? 'bg-blue-100 text-blue-700'
                            : exit.status === 'returned'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {exit.status?.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
