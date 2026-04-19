"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, MapPin, Clock, User, AlertTriangle, CheckCircle, MessageSquare, XCircle } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { createClient } from "@/lib/supabase/client";

interface ExitEvent {
  id: string;
  student: {
    name: string;
    id: string;
    class: string;
    photo: string | null;
  };
  releasingTeacher: {
    name: string;
    photo: string | null;
  };
  destination: string;
  reason: string;
  exitTime: string;
  expectedReturn: string;
  actualReturn: string | null;
  duration: number;
  expectedDuration: number;
  status: string;
  alertTriggered: boolean;
  alertTime: string | null;
  receivingConfirmation: string;
  transitTime: string | null;
  parentNotification: {
    sent: boolean;
    recipient: string;
    deliveredAt: string;
  };
}

interface TimelineItem {
  time: string;
  event: string;
  type: 'normal' | 'warning' | 'alert';
}

interface Alert {
  type: string;
  title: string;
  message: string;
}

export default function ExitDetailsPage() {
  const searchParams = useSearchParams();
  const exitId = searchParams.get("exitId");
  const [exitEvent, setExitEvent] = useState<ExitEvent | null>(null);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    if (exitId) {
      loadExitDetail();
    }
  }, [exitId]);

  const loadExitDetail = async () => {
    if (!exitId) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Fetch exit request with related data
      const { data: exitRequest, error: exitError } = await supabase
        .from('exit_requests')
        .select(`
          *,
          students (
            id,
            student_id_number,
            full_name_en,
            full_name_ar,
            grade,
            section
          ),
          users!exit_requests_requested_by_fkey (
            id,
            full_name_en,
            full_name_ar
          ),
          exit_destinations (
            id,
            name_en,
            name_ar
          )
        `)
        .eq('id', exitId)
        .single();

      if (exitError) throw exitError;
      if (!exitRequest) {
        setError('Exit request not found');
        return;
      }

      const exitData = exitRequest as any;
      const student = exitData.students;
      const teacher = exitData.users;
      const destination = exitData.exit_destinations;

      // Calculate duration
      const exitTime = new Date(exitData.requested_at);
      const returnTime = exitData.returned_at ? new Date(exitData.returned_at) : null;
      const duration = returnTime 
        ? Math.round((returnTime.getTime() - exitTime.getTime()) / 60000)
        : 0;
      
      const expectedDuration = exitData.expected_duration_minutes || 20;
      const isOverdue = !returnTime && exitData.expected_return_at && new Date() > new Date(exitData.expected_return_at);
      const isLateReturn = returnTime && duration > expectedDuration;

      // Build timeline
      const timelineItems: TimelineItem[] = [
        { 
          time: exitTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), 
          event: 'Exit Recorded', 
          type: 'normal' 
        }
      ];

      if (isOverdue || isLateReturn) {
        timelineItems.push({
          time: new Date(exitData.expected_return_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          event: 'Threshold Exceeded',
          type: 'warning'
        });
      }

      if (returnTime) {
        timelineItems.push({
          time: returnTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          event: 'Actual Return',
          type: isLateReturn ? 'alert' : 'normal'
        });
      }

      // Build alerts
      const alertItems: Alert[] = [];
      if (isLateReturn) {
        alertItems.push({
          type: 'timing',
          title: 'TIMING VIOLATION',
          message: `Student returned ${Math.round(((duration - expectedDuration) / expectedDuration) * 100)}% later than the allocated timeframe.`
        });
      }
      if (!isOverdue && !isLateReturn) {
        alertItems.push({
          type: 'route',
          title: 'ROUTE DEVIATION',
          message: 'No deviation detected. Student remained within expected areas.'
        });
      }

      const event: ExitEvent = {
        id: exitData.id,
        student: {
          name: student?.full_name_en || student?.full_name_ar || 'Unknown',
          id: student?.student_id_number || 'N/A',
          class: student?.grade && student?.section ? `Grade ${student.grade}-${student.section}` : 'Unknown Class',
          photo: null
        },
        releasingTeacher: {
          name: teacher?.full_name_en || teacher?.full_name_ar || 'Unknown Teacher',
          photo: null
        },
        destination: destination?.name_en || destination?.name_ar || exitData.destination_id || 'Unknown Destination',
        reason: exitData.notes || 'No reason provided',
        exitTime: exitTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        expectedReturn: exitData.expected_return_at 
          ? new Date(exitData.expected_return_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
          : 'N/A',
        actualReturn: returnTime 
          ? returnTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
          : null,
        duration,
        expectedDuration,
        status: exitData.status || 'pending',
        alertTriggered: isOverdue || isLateReturn,
        alertTime: isOverdue ? new Date(exitData.expected_return_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : null,
        receivingConfirmation: 'Not Acknowledged',
        transitTime: null,
        parentNotification: {
          sent: false,
          recipient: 'Parent/Guardian',
          deliveredAt: ''
        }
      };

      setExitEvent(event);
      setTimeline(timelineItems);
      setAlerts(alertItems);
    } catch (error) {
      console.error('Error loading exit detail:', error);
      setError('Failed to load exit details');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600 mb-4" />
            <p className="text-lg font-semibold text-zinc-900">Loading exit details...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !exitEvent) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-lg font-semibold text-red-900">{error || 'Exit request not found'}</p>
            <Link href="/history" className="text-blue-600 hover:underline mt-4 inline-block">
              Back to History
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="w-full min-h-full">
        <div className="mx-auto max-w-[1600px] space-y-8">
          {/* Header */}
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
            <Link
              href="/history"
              className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to History Feed
            </Link>

          <div className="flex items-start gap-6">
            {/* Student Avatar */}
            <div className="w-24 h-24 rounded-full bg-zinc-200 flex items-center justify-center text-2xl font-bold text-zinc-600 relative">
              JV
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
            </div>

            {/* Student Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm font-medium">
                  EXIT EVENT ID: #{exitEvent.id}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-zinc-900">{exitEvent.student.name}</h1>
              <p className="text-zinc-600 mt-1">{exitEvent.student.class}</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm">
                  Released {exitEvent.exitTime}
                </div>
              </div>
            </div>

            {/* Status Badge */}
            <div className="text-right">
              <div className="text-2xl font-bold text-red-600">Late Return</div>
              <div className="text-sm text-zinc-500 mt-1">Flagged by Automated Sentry</div>
            </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Route Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Route Information */}
            <div className="bg-white rounded-xl border border-zinc-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-zinc-900">Route Information</h2>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
                  APPROVED LEAVE
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {/* Destination */}
                <div>
                  <div className="text-xs font-medium text-zinc-500 mb-2">DESTINATION</div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="font-medium text-zinc-900">{exitEvent.destination}</span>
                  </div>
                </div>

                {/* Releasing Teacher */}
                <div>
                  <div className="text-xs font-medium text-zinc-500 mb-2">RELEASING TEACHER</div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-zinc-200 flex items-center justify-center text-sm font-medium text-zinc-600">
                      ER
                    </div>
                    <span className="font-medium text-zinc-900">
                      {exitEvent.releasingTeacher.name}
                    </span>
                  </div>
                </div>

                {/* Reason */}
                <div className="col-span-2">
                  <div className="text-xs font-medium text-zinc-500 mb-2">REASON</div>
                  <p className="text-sm text-zinc-700 leading-relaxed">{exitEvent.reason}</p>
                </div>

                {/* Receiving Confirmation */}
                <div className="col-span-2">
                  <div className="text-xs font-medium text-zinc-500 mb-2">
                    RECEIVING CONFIRMATION
                  </div>
                  <div className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <span className="font-medium text-red-600">
                      {exitEvent.receivingConfirmation}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Timeline */}
            <div className="bg-white rounded-xl border border-zinc-200 p-6">
              <h2 className="text-xl font-bold text-zinc-900 mb-6">Detailed Timeline</h2>

              <div className="space-y-4">
                {timeline.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-4">
                    <div
                      className={`w-3 h-3 rounded-full mt-1.5 ${
                        item.type === "alert"
                          ? "bg-red-600"
                          : item.type === "warning"
                          ? "bg-orange-600"
                          : "bg-blue-600"
                      }`}
                    />
                    <div className="flex-1">
                      <div className="font-medium text-zinc-900">{item.event}</div>
                      <div className="text-sm text-zinc-500">{item.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* System Alerts */}
            <div className="bg-white rounded-xl border border-zinc-200 p-6">
              <div className="flex items-center gap-2 mb-6">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <h2 className="text-xl font-bold text-zinc-900">System Alerts</h2>
              </div>

              <div className="space-y-3">
                {alerts.map((alert, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-lg ${
                      alert.type === "timing"
                        ? "bg-red-50 border border-red-200"
                        : "bg-zinc-50 border border-zinc-200"
                    }`}
                  >
                    <div
                      className={`text-xs font-bold mb-2 ${
                        alert.type === "timing" ? "text-red-700" : "text-zinc-700"
                      }`}
                    >
                      {alert.title}
                    </div>
                    <p className="text-sm text-zinc-700">{alert.message}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Outbound Communications */}
            <div className="bg-white rounded-xl border border-zinc-200 p-6">
              <div className="flex items-center gap-2 mb-6">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                <h2 className="text-xl font-bold text-zinc-900">Outbound Comms</h2>
              </div>

              {exitEvent.parentNotification.sent && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-1 bg-blue-600 text-white rounded text-xs font-medium">
                      SENT
                    </span>
                    <span className="text-sm font-medium text-zinc-900">Parent Notification</span>
                  </div>
                  <div className="text-sm text-zinc-700">
                    {exitEvent.parentNotification.recipient}
                  </div>
                  <div className="text-xs text-zinc-500 mt-1">
                    Delivered at {exitEvent.parentNotification.deliveredAt}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="bg-zinc-100 rounded-xl p-4">
              <p className="text-sm text-zinc-600 mb-4">
                This event has been logged to the student's behavior file.
              </p>
              <div className="flex gap-3">
                <button className="px-4 py-2 bg-white border border-zinc-300 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors">
                  Discard Flag
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                  Resolve Event
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Duration Summary */}
          <div>
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
              <h3 className="text-lg font-bold mb-6">Duration Summary</h3>

              <div className="text-center mb-6">
                <div className="text-6xl font-bold">{exitEvent.duration}</div>
                <div className="text-xl">min</div>
                <div className="text-sm text-blue-200 mt-2">
                  +{exitEvent.duration - exitEvent.expectedDuration} min over expected
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-blue-200">Expected Return</span>
                  <span className="font-medium">{exitEvent.expectedReturn}</span>
                </div>

                <div className="w-full bg-blue-800 rounded-full h-2 overflow-hidden">
                  <div className="bg-red-500 h-2" style={{ width: "110%" }} />
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
