"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertCircle, Clock, TrendingUp, FileText } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useTranslation } from "@/lib/i18n";

interface BehaviorEvent {
  id: string;
  student: {
    name: string;
    id: string;
    grade: string;
  };
  violation: string;
  recordedBy: string;
  class: string;
  location: string;
  period: string;
  time: string;
  date: string;
  context: string;
  level: string;
  escalated: boolean;
  escalatedTo?: string;
  escalatedAt?: string;
  adminResponse?: {
    decision: string;
    effectiveDates: string;
    assignedBy: string;
    office: string;
    notes: string;
  };
  progression: { time: string; event: string; actor: string }[];
  studentHistory: {
    last30Days: number;
    commonTag: string;
    trendInsight: string;
  };
  recentIncidents: { date: string; type: string; outcome: string }[];
}

export function BehaviorDetailsClient() {
  const searchParams = useSearchParams();
  const flagId = searchParams.get("flagId");
  const { t } = useTranslation();
  const [behaviorEvent, setBehaviorEvent] = useState<BehaviorEvent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const loadBehaviorDetail = async () => {
    if (!flagId) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Fetch behavior incident with related data
      const { data: incident, error: incidentError } = await supabase
        .from('behavior_incidents')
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
          users!behavior_incidents_created_by_fkey (
            id,
            full_name_en,
            full_name_ar
          )
        `)
        .eq('id', flagId)
        .single() as { data: any; error: any };

      if (incidentError) throw incidentError;
      if (!incident) {
        setError(t('messages.noData'));
        return;
      }

      // Fetch recent incidents for this student
      const { data: recentIncidents } = await supabase
        .from('behavior_incidents')
        .select('*')
        .eq('student_id', incident.student_id)
        .neq('id', flagId)
        .order('incident_time', { ascending: false })
        .limit(5);

      // Calculate student history stats
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const { data: recentCount } = await supabase
        .from('behavior_incidents')
        .select('id', { count: 'exact' })
        .eq('student_id', incident.student_id)
        .gte('incident_time', thirtyDaysAgo.toISOString());

      const incidentData = incident as any;
      const student = incidentData.students;
  if (!student) return null;
      const teacher = incidentData.users;

      // Build progression timeline
      const progression = [
        { time: new Date(String(incidentData.incident_time)).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), event: 'Incident Recorded', actor: `Recorded by ${teacher?.full_name_en || 'Teacher'}` }
      ];

      if (incidentData.resolved_at) {
        progression.push({
          time: new Date(String(incidentData.resolved_at)).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          event: 'Resolution',
          actor: incidentData.resolution_status || 'Resolved'
        });
      }

      const behaviorEvent: BehaviorEvent = {
        id: incidentData.id,
        student: {
          name: student?.full_name_en || student?.full_name_ar || 'Unknown',
          id: student?.student_id_number || 'N/A',
          grade: student?.grade ? `Grade ${student.grade}` : 'Unknown Grade'
        },
        violation: incidentData.incident_type || 'Unknown Violation',
        recordedBy: teacher?.full_name_en || teacher?.full_name_ar || 'Unknown Teacher',
        class: incidentData.subject || 'Unknown Class',
        location: incidentData.location || 'Unknown Location',
        period: incidentData.period_number ? `Period ${incidentData.period_number}` : 'Unknown Period',
        time: incidentData.incident_time 
          ? `${new Date(String(incidentData.incident_time)).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
          : 'Unknown Time',
        date: incidentData.incident_time 
          ? new Date(String(incidentData.incident_time)).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
          : 'Unknown Date',
        context: incidentData.description || incidentData.description_ar || 'No details provided',
        level: incidentData.severity_level || 'level_1',
        escalated: incidentData.resolution_status === 'in_progress',
        escalatedTo: incidentData.resolution_status === 'in_progress' ? 'Administration' : undefined,
        adminResponse: incidentData.resolution_notes ? {
          decision: incidentData.resolution_status || 'Pending',
          effectiveDates: incidentData.resolved_at ? `Effective: ${new Date(String(incidentData.resolved_at)).toLocaleDateString()}` : '',
          assignedBy: 'Administration',
          office: 'Office of Student Affairs',
          notes: incidentData.resolution_notes
        } : undefined,
        progression,
        studentHistory: {
          last30Days: recentCount?.length || 0,
          commonTag: incidentData.incident_type || 'General',
          trendInsight: (recentCount?.length || 0) > 2 ? 'Increasing Frequency' : 'Stable'
        },
        recentIncidents: (recentIncidents || []).map((inc: any) => ({
          date: new Date(String(inc.incident_time)).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
          type: inc.incident_type || 'Unknown',
          outcome: inc.resolution_status || 'Pending'
        }))
      };

      setBehaviorEvent(behaviorEvent);
    } catch (error) {
      console.error('Error loading behavior detail:', error);
      setError(t('messages.loadError'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (flagId) {
      loadBehaviorDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flagId]);

  if (error || (!behaviorEvent && !isLoading)) {
    return (
      <>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-lg font-semibold text-red-900">{error || t('messages.noData')}</p>
            <Link href="/dashboard/history" className="text-blue-600 hover:underline mt-4 inline-block">
              {t('common.back')}
            </Link>
          </div>
        </div>
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <div className="w-full min-h-full">
          <div className="mx-auto max-w-[1600px] space-y-8">
            {/* Skeleton Loading */}
            <div className="bg-white rounded-xl border border-zinc-200 p-6 animate-pulse">
              <div className="h-4 w-40 bg-zinc-200 rounded mb-4" />
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 rounded-full bg-zinc-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-6 w-56 bg-zinc-200 rounded" />
                  <div className="h-4 w-80 bg-zinc-100 rounded" />
                  <div className="h-4 w-48 bg-zinc-100 rounded" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-xl border border-zinc-200 p-6 animate-pulse">
                  <div className="h-5 w-40 bg-zinc-200 rounded mb-6" />
                  <div className="h-20 w-full bg-zinc-100 rounded" />
                </div>
              </div>
              <div className="space-y-6">
                <div className="bg-white rounded-xl border border-zinc-200 p-6 animate-pulse">
                  <div className="h-5 w-56 bg-zinc-200 rounded mb-4" />
                  <div className="h-24 w-full bg-zinc-100 rounded" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // At this point, behaviorEvent is guaranteed to be non-null
  if (!behaviorEvent) return null;

  return (
    <>
      <div className="w-full min-h-full">
        <div className="mx-auto max-w-[1600px] space-y-8">
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
            <Link
              href="/dashboard/history"
              className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('common.back')}
            </Link>

            <div className="flex items-start gap-6">
              <div className="w-24 h-24 rounded-full bg-zinc-200 flex items-center justify-center text-2xl font-bold text-zinc-600 relative">
                JV
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-white" />
                </div>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm font-medium">
                    LEVEL 3 VIOLATION
                  </span>
                </div>
                <h1 className="text-3xl font-bold text-zinc-900">{behaviorEvent.student.name}</h1>
                <p className="text-zinc-600 mt-1">
                  {t('students.studentId')}: {behaviorEvent.student.id} • {behaviorEvent.student.grade}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="text-sm text-zinc-500">{t('historyDetails.recordedBy')}:</div>
                  <div className="text-sm font-medium text-zinc-900">{behaviorEvent.recordedBy}</div>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  Export PDF
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <h2 className="text-xl font-bold text-zinc-900 mb-6">Event Context</h2>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div>
                    <div className="text-xs font-medium text-zinc-500 mb-1">CLASS</div>
                    <div className="text-sm font-medium text-zinc-900">{behaviorEvent.class}</div>
                    <div className="text-xs text-zinc-600">{behaviorEvent.location}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-500 mb-1">PERIOD</div>
                    <div className="text-sm font-medium text-zinc-900">{behaviorEvent.period}</div>
                    <div className="text-xs text-zinc-600">{behaviorEvent.time}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-500 mb-1">TIMESTAMP</div>
                    <div className="text-sm font-medium text-zinc-900">{behaviorEvent.date}</div>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="text-xs font-medium text-zinc-500 mb-2">{t('historyDetails.incidentDescription')}</div>
                  <p className="text-sm text-zinc-700 leading-relaxed bg-zinc-50 p-4 rounded-lg border border-zinc-200">
                    {behaviorEvent.context}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-bold text-zinc-900">Progression</h2>
                </div>

                <div className="space-y-4">
                  {behaviorEvent.progression.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            idx === behaviorEvent.progression.length - 1 ? "bg-green-600" : "bg-blue-600"
                          }`}
                        />
                        {idx < behaviorEvent.progression.length - 1 && (
                          <div className="w-0.5 h-12 bg-zinc-200 my-1" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-sm font-medium text-zinc-900">{step.time}</span>
                          <span className="text-sm font-semibold text-zinc-900">{step.event}</span>
                        </div>
                        <div className="text-sm text-zinc-600">{step.actor}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {behaviorEvent.adminResponse && (
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5" />
                    <h2 className="text-xl font-bold">{t('historyDetails.administrativeResolution')}</h2>
                  </div>

                  <div className="mb-4">
                    <span className="px-3 py-1 bg-white/20 rounded-lg text-sm font-medium">FINALIZED</span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-medium text-blue-200 mb-1">DECISION</div>
                      <div className="text-lg font-bold">{behaviorEvent.adminResponse.decision}</div>
                      <div className="text-sm text-blue-200 mt-1">
                        {behaviorEvent.adminResponse.effectiveDates}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-medium text-blue-200 mb-1">{t('historyDetails.assignedBy')}</div>
                      <div className="text-sm font-medium">{behaviorEvent.adminResponse.assignedBy}</div>
                      <div className="text-xs text-blue-200">{t('historyDetails.office')}</div>
                    </div>

                    <div>
                      <div className="text-xs font-medium text-blue-200 mb-2">{t('historyDetails.officialNotes')}</div>
                      <p className="text-sm leading-relaxed text-blue-50">{behaviorEvent.adminResponse.notes}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <h3 className="text-lg font-bold text-zinc-900 mb-4">Historical Behavior Summary</h3>

                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-medium text-zinc-500 mb-2">LAST 30 DAYS</div>
                    <div className="text-3xl font-bold text-red-600">{behaviorEvent.studentHistory.last30Days}</div>
                    <div className="text-sm text-zinc-600">Events recorded</div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-zinc-500 mb-2">COMMON TAG</div>
                    <div className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm font-medium inline-block">
                      {behaviorEvent.studentHistory.commonTag}
                    </div>
                    <div className="text-xs text-zinc-600 mt-1">Appears in 2 of 3 incidents</div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-zinc-500 mb-2">TREND INSIGHT</div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-orange-600" />
                      <span className="text-sm font-medium text-orange-600">
                        {behaviorEvent.studentHistory.trendInsight}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-600 mt-1">Severity rising over last 60 days</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-zinc-200 p-6">
                <h3 className="text-lg font-bold text-zinc-900 mb-4">Recent Incidents</h3>

                <div className="space-y-3">
                  {behaviorEvent.recentIncidents.map((incident, idx) => (
                    <div key={idx} className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
                      <div className="text-xs text-zinc-500 mb-1">{incident.date}</div>
                      <div className="text-sm font-medium text-zinc-900 mb-1">{incident.type}</div>
                      <div className="text-xs text-zinc-600">Outcome: {incident.outcome}</div>
                    </div>
                  ))}
                </div>

                <button 
                  onClick={() => alert('Full history feature coming soon')}
                  className="w-full mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  {t('historyDetails.viewFullHistory')} (124 {t('historyDetails.moreEntries')})
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

