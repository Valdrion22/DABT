'use client';

import { AlertTriangle, Clock, User, TrendingUp } from 'lucide-react';
import type { StudentBehaviorSummary, BehaviorIncident } from '@/lib/types/behavior';
import { getViolationLabel,  getPatternSeverityColor } from '@/lib/types/behavior';
import { useTranslation } from '@/lib/i18n';

// ─── PROPS ───────────────────────────────────────────────────────────────────

interface StudentHistoryPanelProps {
  studentId?: number;
  summary: StudentBehaviorSummary | null;
  isLoading: boolean;
}

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export function StudentHistoryPanel({
  studentId,
  summary,
  isLoading
}: StudentHistoryPanelProps) {
  const { t, language } = useTranslation();
  
  // ── Empty State ────────────────────────────────────────────────────────────

  if (!studentId) {
    return (
      <div className="h-full rounded-[22px] bg-slate-50 border border-slate-200 p-8 flex flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 mb-4">
          <User className="h-8 w-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">{t.dashboard.noStudentSelected}</h3>
        <p className="text-sm text-slate-600">
          {t.dashboard.selectStudentToViewHistory}
        </p>
      </div>
    );
  }

  // ── Loading State ──────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="h-full rounded-[22px] bg-white border border-slate-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-3/4" />
          <div className="h-4 bg-slate-200 rounded w-1/2" />
          <div className="space-y-3 pt-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-slate-100 rounded-[14px]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── No Data State ──────────────────────────────────────────────────────────

  if (!summary) {
    return (
      <div className="h-full rounded-[22px] bg-white border border-slate-200 p-8 flex flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
          <TrendingUp className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">Clean Record</h3>
        <p className="text-sm text-slate-600">
          This student has no behavior incidents on record
        </p>
      </div>
    );
  }

  // ── Main Content ───────────────────────────────────────────────────────────

  return (
    <div className="h-full rounded-[22px] bg-white border border-slate-200 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-slate-200">
        <h3 className="text-lg font-bold text-slate-900 mb-1">{t.dashboard.behaviorHistory}</h3>
        <p className="text-sm text-slate-600">{t.dashboard.recentIncidentsAndPatterns}</p>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide p-6 space-y-6">
        {/* Statistics */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-[14px] bg-slate-50 border border-slate-200">
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {summary.total_incidents}
            </div>
            <div className="text-xs text-slate-600 mt-1">Total</div>
          </div>
          <div className="p-3 rounded-[14px] bg-amber-50 border border-amber-200">
            <div className="text-2xl font-bold text-amber-700 tabular-nums">
              {summary.incidents_this_month}
            </div>
            <div className="text-xs text-amber-700 mt-1">This Month</div>
          </div>
          <div className="p-3 rounded-[14px] bg-red-50 border border-red-200">
            <div className="text-2xl font-bold text-red-700 tabular-nums">
              {summary.incidents_this_week}
            </div>
            <div className="text-xs text-red-700 mt-1">This Week</div>
          </div>
        </div>

        {/* Severity Breakdown */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-slate-700">Severity Breakdown</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all"
                  style={{
                    width: `${(summary.level_1_count / summary.total_incidents) * 100}%`
                  }}
                />
              </div>
              <span className="text-sm font-medium text-slate-600 w-16 text-right tabular-nums">
                {summary.level_1_count} L1
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all"
                  style={{
                    width: `${(summary.level_2_count / summary.total_incidents) * 100}%`
                  }}
                />
              </div>
              <span className="text-sm font-medium text-slate-600 w-16 text-right tabular-nums">
                {summary.level_2_count} L2
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-red-500 transition-all"
                  style={{
                    width: `${(summary.level_3_count / summary.total_incidents) * 100}%`
                  }}
                />
              </div>
              <span className="text-sm font-medium text-slate-600 w-16 text-right tabular-nums">
                {summary.level_3_count} L3
              </span>
            </div>
          </div>
        </div>

        {/* Active Patterns */}
        {summary.active_patterns.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Pattern Detected
            </h4>
            {summary.active_patterns.map((pattern) => (
              <div
                key={pattern.id}
                className="p-4 rounded-[14px] border-2"
                style={{
                  borderColor: `${getPatternSeverityColor(pattern.severity)}40`,
                  backgroundColor: `${getPatternSeverityColor(pattern.severity)}10`
                }}
              >
                <div className="flex items-start gap-2 mb-2">
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-bold uppercase"
                    style={{
                      backgroundColor: `${getPatternSeverityColor(pattern.severity)}20`,
                      color: getPatternSeverityColor(pattern.severity)
                    }}
                  >
                    {pattern.severity}
                  </span>
                  <span className="text-xs text-slate-600">
                    {pattern.incident_count} incidents
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-900 leading-relaxed" dir="rtl" lang="ar">
                  {pattern.description_ar}
                </p>
                {!pattern.admin_notified && (
                  <p className="text-xs text-amber-700 mt-2 font-medium">
                    ⚠ Administration not yet notified
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Recent Incidents */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-700">{t.dashboard.recentIncidents} ({t.time.lastMonth})</h4>
          {summary.recent_incidents.length === 0 ? (
            <div className="p-4 rounded-[14px] bg-green-50 border border-green-200 text-center">
              <p className="text-sm text-green-700 font-medium">{t.dashboard.noRecentIncidents}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {summary.recent_incidents.map((incident) => (
                <IncidentCard key={incident.id} incident={incident} />
              ))}
            </div>
          )}
        </div>

        {/* View Full History Link */}
        {summary.total_incidents > 5 && (
          <button
            type="button"
            className="w-full h-10 rounded-[14px] border-2 border-purple-200 bg-purple-50 text-purple-700 font-semibold text-sm hover:bg-purple-100 active:scale-[0.98] transition-all"
          >
            View Full History ({summary.total_incidents} total)
          </button>
        )}
      </div>
    </div>
  );
}

// ─── INCIDENT CARD ───────────────────────────────────────────────────────────

function IncidentCard({ incident }: { incident: BehaviorIncident }) {
  const severityColors = {
    1: { bg: '#EFF6FF', border: '#DBEAFE', text: '#1E40AF' },
    2: { bg: '#FEF3C7', border: '#FDE68A', text: '#92400E' },
    3: { bg: '#FEE2E2', border: '#FECACA', text: '#991B1B' }
  };

  const colors = severityColors[incident.severity_level as 1 | 2 | 3];

  return (
    <div
      className="p-3 rounded-[14px] border"
      style={{
        backgroundColor: colors.bg,
        borderColor: colors.border
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <span
          className="text-xs font-bold px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: colors.border,
            color: colors.text
          }}
        >
          Level {incident.severity_level}
        </span>
        <span className="text-xs text-slate-600 flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {formatRelativeTime(incident.timestamp)}
        </span>
      </div>
      <p className="text-sm font-medium text-slate-900 mb-1" dir="rtl" lang="ar">
        {getViolationLabel(incident.violation_type, 'ar')}
      </p>
      {incident.details && (
        <p className="text-xs text-slate-600 line-clamp-2" dir="rtl" lang="ar">
          {incident.details}
        </p>
      )}
      <div className="flex items-center gap-2 mt-2 text-xs text-slate-600">
        <span dir="rtl" lang="ar">{incident.teacher_name_ar}</span>
        {incident.subject && (
          <>
            <span>•</span>
            <span dir="rtl" lang="ar">{incident.subject}</span>
          </>
        )}
      </div>
    </div>
  );
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
}
