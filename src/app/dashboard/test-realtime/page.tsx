/**
 * Realtime Test Page
 * Quick diagnostic to see if realtime is working
 * 
 * Access: /dashboard/test-realtime
 */

'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type ConnectionStatus = 'connecting' | 'connected' | 'error' | 'closed';

interface TestResult {
  table: string;
  status: ConnectionStatus;
  error?: string;
  lastEvent?: string;
  eventCount: number;
}

export default function TestRealtimePage() {
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  // Get school ID
  useEffect(() => {
    const fetchSchoolId = async () => {
      const supabase = await createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) return;

      const { data: userData } = await supabase
        .from('users')
        .select('school_id')
        .eq('id', session.user.id)
        .single<{ school_id: string }>();

      setSchoolId(userData?.school_id || null);
    };

    fetchSchoolId();
  }, []);

  const runTest = async () => {
    if (!schoolId) {
      alert('No school ID found. Please log in.');
      return;
    }

    setIsRunning(true);
    setResults([]);

    const supabase = await createClient();
    const tables = [
      'behavior_incidents',
      'exit_requests',
      'scan_sessions',
      'alert_log',
      'students',
    ];

    const channels: any[] = [];

    tables.forEach((table) => {
      const testResult: TestResult = {
        table,
        status: 'connecting',
        eventCount: 0,
      };

      setResults((prev) => [...prev, testResult]);

      const channel = supabase
        .channel(`test-${table}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table,
            filter: `school_id=eq.${schoolId}`,
          },
          (payload) => {
            console.log(`[Test] ${table} event:`, payload);
            setResults((prev) =>
              prev.map((r) =>
                r.table === table
                  ? {
                      ...r,
                      lastEvent: payload.eventType,
                      eventCount: r.eventCount + 1,
                    }
                  : r
              )
            );
          }
        )
        .subscribe((status, err) => {
          console.log(`[Test] ${table} status:`, status, err);

          if (status === 'SUBSCRIBED') {
            setResults((prev) =>
              prev.map((r) =>
                r.table === table ? { ...r, status: 'connected' } : r
              )
            );
          } else if (status === 'CHANNEL_ERROR') {
            setResults((prev) =>
              prev.map((r) =>
                r.table === table
                  ? {
                      ...r,
                      status: 'error',
                      error: err?.message || 'Channel error - check RLS policies',
                    }
                  : r
              )
            );
          } else if (status === 'TIMED_OUT') {
            setResults((prev) =>
              prev.map((r) =>
                r.table === table
                  ? { ...r, status: 'error', error: 'Connection timed out' }
                  : r
              )
            );
          } else if (status === 'CLOSED') {
            setResults((prev) =>
              prev.map((r) =>
                r.table === table ? { ...r, status: 'closed' } : r
              )
            );
          }
        });

      channels.push(channel);
    });

    // Cleanup after 30 seconds
    setTimeout(() => {
      channels.forEach((ch) => supabase.removeChannel(ch));
      setIsRunning(false);
    }, 30000);
  };

  const getStatusBadge = (status: ConnectionStatus) => {
    switch (status) {
      case 'connecting':
        return <Badge variant="outline">Connecting...</Badge>;
      case 'connected':
        return <Badge className="bg-green-500">✅ Connected</Badge>;
      case 'error':
        return <Badge variant="destructive">❌ Error</Badge>;
      case 'closed':
        return <Badge variant="secondary">Closed</Badge>;
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Realtime Connection Test</CardTitle>
          <CardDescription>
            Test if Supabase Realtime is working for your school
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {schoolId && (
            <div className="text-sm text-muted-foreground">
              School ID: <code className="bg-muted px-2 py-1 rounded">{schoolId}</code>
            </div>
          )}

          <Button onClick={runTest} disabled={isRunning || !schoolId}>
            {isRunning ? 'Testing... (30s)' : 'Run Test'}
          </Button>

          {results.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold">Results:</h3>
              {results.map((result) => (
                <Card key={result.table}>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-mono text-sm">{result.table}</div>
                        {result.error && (
                          <div className="text-xs text-red-500 mt-1">
                            {result.error}
                          </div>
                        )}
                        {result.lastEvent && (
                          <div className="text-xs text-muted-foreground mt-1">
                            Last event: {result.lastEvent} (Total: {result.eventCount})
                          </div>
                        )}
                      </div>
                      {getStatusBadge(result.status)}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="mt-6 p-4 bg-muted rounded-lg text-sm space-y-2">
            <h4 className="font-semibold">Troubleshooting:</h4>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>
                <strong>CHANNEL_ERROR:</strong> Run{' '}
                <code>migrations/fix_realtime_quick.sql</code> in Supabase SQL Editor
              </li>
              <li>
                <strong>TIMED_OUT:</strong> Check Supabase dashboard → Database → Replication
              </li>
              <li>
                <strong>No events:</strong> Try creating a behavior incident or exit request
              </li>
              <li>
                <strong>All connected:</strong> Realtime is working! ✅
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
