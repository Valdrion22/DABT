'use client';

import React, { useState, useEffect } from 'react';
import { UniversalQrScanner } from '@/features/scanner/UniversalQrScanner';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';

export default function AttendanceScannerPage() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ present: 0, total: 0 });
  const supabase = createClient();

  useEffect(() => {
    async function loadSession() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Find an open session for today for this teacher
      const { data: sessions, error } = await supabase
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
    // Very basic stats
    const { count } = await supabase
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
    
    // Create dummy session for demonstration. In real app, select class/section.
    const { data, error } = await supabase.from('attendance_sessions').insert({
      school_id: userProfile?.school_id,
      teacher_id: user.id,
      grade: '10', // Hardcoded for MVP
      section: 'A', // Hardcoded for MVP
      session_date: new Date().toISOString().split('T')[0],
      status: 'open'
    }).select().single();

    if (data) {
      setSession(data);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="flex items-center justify-center p-12"><Loader2 className="animate-spin w-8 h-8 text-blue-500" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance Scanner</h1>

      {!session ? (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm text-center border border-gray-100 dark:border-gray-700">
          <p className="text-gray-600 dark:text-gray-400 mb-4">No open session found for today.</p>
          <button 
            onClick={handleCreateSession}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
          >
            Start New Session
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex justify-between items-center">
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">Session Active</p>
              <p className="text-sm text-gray-500">Grade {session.grade} - Section {session.section}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-blue-600">{stats.present}</p>
              <p className="text-xs text-gray-500 uppercase">Present</p>
            </div>
          </div>

          <UniversalQrScanner 
            scanContext="attendance" 
            sessionId={session.id}
            title="Scan Student Card"
            description="Hold the QR code inside the frame to record attendance."
            onResult={(res) => {
              if (res.ok) {
                loadStats(session.id);
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
