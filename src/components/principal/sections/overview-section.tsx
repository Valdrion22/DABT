'use client';

import { motion } from 'framer-motion';
import {
  Calendar,
  Flag,
  LogOut,
  Users,
  TrendingUp,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import {} from '../smart-card';
import { usePrincipalDashboardStore } from '@/lib/store/principal-dashboard-store';

// Mock data - replace with real data
const quickMetrics = [
  {
    label: 'Attendance Rate',
    value: '94.2%',
    trend: '+1.2%',
    trendDirection: 'up' as const,
    icon: Calendar,
    color: '#10B981',
    bgColor: '#ECFDF5'
  },
  {
    label: 'Behavior Incidents',
    value: '18',
    trend: '+3 today',
    trendDirection: 'up' as const,
    icon: Flag,
    color: '#EF4444',
    bgColor: '#FEE2E2'
  },
  {
    label: 'Students Present',
    value: '1,247',
    trend: 'of 1,324',
    trendDirection: 'neutral' as const,
    icon: Users,
    color: '#3B82F6',
    bgColor: '#DBEAFE'
  },
  {
    label: 'Exit Requests',
    value: '12',
    trend: 'Approved today',
    trendDirection: 'neutral' as const,
    icon: LogOut,
    color: '#F59E0B',
    bgColor: '#FEF3C7'
  },
];

const priorityActions = [
  {
    id: 'class-11-a',
    title: 'Class 11-أ needs attention',
    description: 'Behavior violations increased 340% this week',
    severity: 'critical' as const,
    action: 'Investigate',
    target: { domain: 'behavior', scope: 'class', scopeId: '11-أ' }
  },
  {
    id: 'grade-10-attendance',
    title: 'Grade 10 attendance declining',
    description: 'Dropped from 94% to 87% over past 2 weeks',
    severity: 'warning' as const,
    action: 'Review',
    target: { domain: 'attendance', scope: 'grade', scopeId: '10' }
  },
  {
    id: 'period-4-pattern',
    title: '68% of violations in Period 4',
    description: 'Pattern detected during afternoon classes',
    severity: 'info' as const,
    action: 'Analyze',
    target: { domain: 'behavior', scope: 'school', scopeId: null }
  },
];

export function OverviewSection() {
  const { setSection, setExploreDomain, setExploreScope } = usePrincipalDashboardStore();

  const handlePriorityAction = (target: any) => {
    setExploreDomain(target.domain);
    setExploreScope(target.scope, target.scopeId);
    setSection('explore');
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="max-w-[1600px] mx-auto space-y-8">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl p-12"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 50%, #6D28D9 100%)'
          }}
        >
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-20 -translate-y-48 translate-x-48 bg-white" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10 translate-y-32 -translate-x-32 bg-white" />

          <div className="relative z-10">
            <p className="text-sm font-semibold uppercase tracking-widest mb-4 text-purple-200">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <h1 className="text-5xl font-bold text-white mb-4">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
              <span lang="ar" dir="rtl" style={{ fontFamily: '"IBM Plex Arabic", sans-serif' }}>
                د. فهد
              </span>
            </h1>
            <p className="text-xl text-purple-100 mb-8">
              Here&apos;s what needs your attention today
            </p>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickMetrics.map((metric, index) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 * index }}
                  className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20"
                >
                  <div className="flex items-center justify-between mb-3">
                    <metric.icon className="w-5 h-5 text-white" strokeWidth={2} />
                    {metric.trendDirection === 'up' && (
                      <TrendingUp className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <p className="text-3xl font-bold text-white mb-1">{metric.value}</p>
                  <p className="text-sm text-purple-200">{metric.trend}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Priority Actions */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">What needs your attention</h2>
              <p className="text-sm text-slate-600">Priority actions based on AI analysis</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {priorityActions.map((action, index) => {
              const severityConfig = {
                critical: { bg: '#FEE2E2', border: '#DC2626', badge: '#DC2626' },
                warning: { bg: '#FFEDD5', border: '#EA580C', badge: '#EA580C' },
                info: { bg: '#DBEAFE', border: '#2563EB', badge: '#2563EB' }
              };

              const config = severityConfig[action.severity];

              return (
                <motion.button
                  key={action.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 * index }}
                  onClick={() => handlePriorityAction(action.target)}
                  className="group p-6 rounded-2xl border-2 transition-all duration-300 hover:shadow-xl text-left"
                  style={{
                    backgroundColor: config.bg,
                    borderColor: `${config.border}40`
                  }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-slate-900">{action.title}</h3>
                        <span
                          className="px-3 py-1 rounded-full text-xs font-bold uppercase"
                          style={{
                            backgroundColor: `${config.badge}20`,
                            color: config.badge
                          }}
                        >
                          {action.severity}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 mb-4">{action.description}</p>
                      <div className="flex items-center font-semibold" style={{ color: config.border }}>
                        <span>{action.action}</span>
                        <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform duration-300" />
                      </div>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                title: 'Attendance',
                description: 'Monitor school-wide patterns',
                icon: Calendar,
                color: '#10B981',
                bgColor: '#ECFDF5',
                domain: 'attendance'
              },
              {
                title: 'Behavior',
                description: 'View incidents and violations',
                icon: Flag,
                color: '#EF4444',
                bgColor: '#FEE2E2',
                domain: 'behavior'
              },
              {
                title: 'Exits',
                description: 'Track student movements',
                icon: LogOut,
                color: '#F59E0B',
                bgColor: '#FEF3C7',
                domain: 'exits'
              },
              {
                title: 'Students',
                description: 'Search and view profiles',
                icon: Users,
                color: '#3B82F6',
                bgColor: '#DBEAFE',
                domain: 'students'
              },
            ].map((action, index) => (
              <motion.button
                key={action.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 * index }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setExploreDomain(action.domain as any);
                  setSection('explore');
                }}
                className="group p-6 rounded-2xl border-2 border-slate-200 hover:border-slate-300 bg-white hover:shadow-xl transition-all duration-300 text-left"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300"
                  style={{ backgroundColor: action.bgColor }}
                >
                  <action.icon className="w-6 h-6" style={{ color: action.color }} strokeWidth={2} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{action.title}</h3>
                <p className="text-sm text-slate-600 mb-4">{action.description}</p>
                <div className="flex items-center font-semibold" style={{ color: action.color }}>
                  <span>Explore</span>
                  <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform duration-300" />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
