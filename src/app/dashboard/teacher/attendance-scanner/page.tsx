'use client';

import React, { useState, useEffect } from 'react';
import { UniversalQrScanner } from '@/features/scanner/UniversalQrScanner';
import { createClient } from '@/lib/supabase/client';
import { Loader2, Users, CheckCircle2, Clock, BookOpen } from 'lucide-react';

interface AttendanceSession {
  id: string;
  school_id: string;
  teacher_id: string;
  grade: string;
  section: string;
  session_date: string;
  status: string;
  created_at: string;
}

export default function AttendanceScannerPage() {
  const [session, setSession] = useState<AttendanceSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ present: 0, total: 0 });
  const supabase = createClient();

  useEffect(() => {
    async function loadSession() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: sessions, error } = await (supabase as any)
        .from('attendance_sessions')
        .select('*')
        .eq('teacher_id', user.id)
        .eq('status', 'open')
        .eq('session_date', new Date().toISOString().split('T')[0])
        .order('created_at', { ascending: false })
        .limit(1);

      if (sessions && sessions.length > 0) {
        setSession(sessions[0]);
        await loadStats(sessions[0].id);
      }
      setLoading(false);
    }
    loadSession();
  }, []);

  const loadStats = async (sessionId: string) => {
    const { count } = await (supabase as any)
      .from('attendance_records')
      .select('*', { count: 'exact', head: true })
      .eq('session_id', sessionId);
    setStats(s => ({ ...s, present: count || 0 }));
  };

  const handleCreateSession = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: userProfile } = await supabase.from('users').select('school_id').eq('id', user.id).single();
    
    const { data, error } = await (supabase as any).from('attendance_sessions').insert({
      school_id: userProfile?.school_id,
      teacher_id: user.id,
      grade: '10',
      section: 'A',
      session_date: new Date().toISOString().split('T')[0],
      status: 'open'
    }).select().single();

    if (data) {
      setSession(data);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-12 h-12 mx-auto text-primary-600 animate-spin mb-4" />
          <p className="text-gray-600 font-medium">Loading session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-600 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/30">
            <BookOpen className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Attendance Scanner</h1>
            <p className="text-gray-600">Scan student cards to record attendance</p>
          </div>
        </div>

        {!session ? (
          <div className="rounded-3xl bg-white/90 backdrop-blur-xl border-2 border-white/20 shadow-2xl p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <Clock className="w-10 h-10 text-gray-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Active Session</h2>
            <p className="text-gray-600 mb-6">Start a new attendance session to begin scanning</p>
            <button 
              onClick={handleCreateSession}
              className="px-8 py-3 bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white rounded-2xl font-bold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transition-all active:scale-95"
            >
              Start New Session
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Session Info Card */}
            <div className="rounded-3xl bg-gradient-to-br from-white/90 via-white/80 to-white/70 backdrop-blur-xl border-2 border-white/20 shadow-2xl p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Active Session</p>
                    <p className="text-xl font-bold text-gray-900">
                      Grade {session.grade} - Section {session.section}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-primary-600">{stats.present}</span>
                    <span className="text-lg text-gray-500 font-medium">present</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Scanner */}
            <UniversalQrScanner 
              scanContext="attendance" 
              sessionId={session.id}
              title="Scan Student Card"
              description="Position the QR code within the frame to record attendance"
              onResult={(res) => {
                if (res.ok) {
                  loadStats(session.id);
                }
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
