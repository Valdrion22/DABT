'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Flag,
  LogOut,
  Users,
  Building2,
  Layers,
  School,
  BarChart3,
  TrendingUp,
  Activity,
  AlertTriangle,
  Clock,
  ArrowLeft
} from 'lucide-react';
import { StepSelector } from '../step-selector';
import { usePrincipalDashboardStore } from '@/lib/store/principal-dashboard-store';
import type { ExploreDomain, ExploreScope, ExploreMetric, ExploreTimeframe } from '@/lib/types/principal-dashboard';

export function ExploreSection() {
  const {
    exploreState,
    setExploreDomain,
    setExploreScope,
    setExploreMetric,
    setExploreTimeframe,
    resetExplore,
    goBackInDrillDown,
    setExploreStateToURL
  } = usePrincipalDashboardStore();

  // Sync state to URL on changes
  useEffect(() => {
    if (exploreState.mode === 'results' || exploreState.mode === 'drill-down') {
      setExploreStateToURL();
    }
  }, [exploreState, setExploreStateToURL]);

  // Step 1: Domain Selection
  if (exploreState.mode === 'select-domain') {
    const domainOptions = [
      {
        id: 'attendance',
        label: 'Attendance',
        description: 'Monitor presence, absences, and tardiness patterns',
        icon: Calendar,
        color: '#10B981',
        bgColor: '#ECFDF5',
        recommended: false
      },
      {
        id: 'behavior',
        label: 'Behavior',
        description: 'View incidents, violations, and disciplinary actions',
        icon: Flag,
        color: '#EF4444',
        bgColor: '#FEE2E2',
        recommended: true, // AI recommendation based on recent spike
      },
      {
        id: 'exits',
        label: 'Exits',
        description: 'Track student movements and exit requests',
        icon: LogOut,
        color: '#F59E0B',
        bgColor: '#FEF3C7',
        recommended: false
      },
      {
        id: 'students',
        label: 'Students',
        description: 'Search and view individual student profiles',
        icon: Users,
        color: '#3B82F6',
        bgColor: '#DBEAFE',
        recommended: false
      },
    ];

    return (
      <div className="min-h-screen pt-24 pb-12 px-6 flex items-center justify-center">
        <StepSelector
          title="What would you like to explore?"
          subtitle="Choose a domain to begin your investigation"
          options={domainOptions}
          onSelect={(id) => setExploreDomain(id as ExploreDomain)}
          columns={2}
        />
      </div>
    );
  }

  // Step 2: Scope Selection
  if (exploreState.mode === 'select-scope') {
    const scopeOptions = [
      {
        id: 'school',
        label: 'Entire School',
        description: 'View data across all grades and classes',
        icon: Building2,
        color: '#8B5CF6',
        bgColor: '#F5F3FF',
        recommended: false
      },
      {
        id: 'grade',
        label: 'Specific Grade',
        description: 'Focus on a single grade level (9th, 10th, or 11th)',
        icon: Layers,
        color: '#3B82F6',
        bgColor: '#DBEAFE',
        recommended: exploreState.domain === 'behavior', // Recommend for behavior
      },
      {
        id: 'class',
        label: 'Specific Class',
        description: 'Deep dive into a single class with student-level details',
        icon: School,
        color: '#10B981',
        bgColor: '#ECFDF5',
        recommended: false
      },
      {
        id: 'compare',
        label: 'Compare Groups',
        description: 'Side-by-side comparison of multiple classes or grades',
        icon: BarChart3,
        color: '#F59E0B',
        bgColor: '#FEF3C7',
        recommended: false
      },
    ];

    return (
      <div className="min-h-screen pt-24 pb-12 px-6 flex items-center justify-center">
        <div className="w-full max-w-6xl">
          {/* Back button */}
          <button
            onClick={resetExplore}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back to domain selection</span>
          </button>

          <StepSelector
            title="What scope would you like to view?"
            subtitle={`Exploring ${exploreState.domain} data`}
            options={scopeOptions}
            onSelect={(id) => setExploreScope(id as ExploreScope)}
            columns={2}
          />
        </div>
      </div>
    );
  }

  // Step 3: Metric Selection
  if (exploreState.mode === 'select-metric') {
    const metricOptions = [
      {
        id: 'overview',
        label: 'Overview',
        description: 'High-level summary with key metrics and statistics',
        icon: Activity,
        color: '#8B5CF6',
        bgColor: '#F5F3FF',
        recommended: true
      },
      {
        id: 'trends',
        label: 'Trends',
        description: 'Historical patterns and changes over time',
        icon: TrendingUp,
        color: '#3B82F6',
        bgColor: '#DBEAFE',
        recommended: false
      },
      {
        id: 'patterns',
        label: 'Patterns',
        description: 'AI-detected patterns and correlations',
        icon: BarChart3,
        color: '#10B981',
        bgColor: '#ECFDF5',
        recommended: false
      },
      {
        id: 'anomalies',
        label: 'Anomalies',
        description: 'Unusual spikes, drops, or outliers',
        icon: AlertTriangle,
        color: '#EF4444',
        bgColor: '#FEE2E2',
        recommended: false
      },
    ];

    return (
      <div className="min-h-screen pt-24 pb-12 px-6 flex items-center justify-center">
        <div className="w-full max-w-6xl">
          {/* Back button */}
          <button
            onClick={() => setExploreDomain(exploreState.domain!)}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back to scope selection</span>
          </button>

          <StepSelector
            title="What metric would you like to see?"
            subtitle={`${exploreState.domain} • ${exploreState.scope}`}
            options={metricOptions}
            onSelect={(id) => setExploreMetric(id as ExploreMetric)}
            columns={2}
          />
        </div>
      </div>
    );
  }

  // Step 4: Timeframe Selection
  if (exploreState.mode === 'select-timeframe') {
    const timeframeOptions = [
      {
        id: 'today',
        label: 'Today',
        description: 'Current day data and real-time updates',
        icon: Clock,
        color: '#10B981',
        bgColor: '#ECFDF5',
        recommended: true
      },
      {
        id: 'week',
        label: 'This Week',
        description: 'Last 7 days including today',
        icon: Calendar,
        color: '#3B82F6',
        bgColor: '#DBEAFE',
        recommended: false
      },
      {
        id: 'month',
        label: 'This Month',
        description: 'Current month data and trends',
        icon: Calendar,
        color: '#8B5CF6',
        bgColor: '#F5F3FF',
        recommended: false
      },
      {
        id: 'custom',
        label: 'Custom Range',
        description: 'Select specific start and end dates',
        icon: Calendar,
        color: '#F59E0B',
        bgColor: '#FEF3C7',
        recommended: false
      },
    ];

    return (
      <div className="min-h-screen pt-24 pb-12 px-6 flex items-center justify-center">
        <div className="w-full max-w-6xl">
          {/* Back button */}
          <button
            onClick={() => setExploreScope(exploreState.scope!, exploreState.scopeId || undefined)}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back to metric selection</span>
          </button>

          <StepSelector
            title="What timeframe?"
            subtitle={`${exploreState.domain} • ${exploreState.scope} • ${exploreState.metric}`}
            options={timeframeOptions}
            onSelect={(id) => setExploreTimeframe(id as ExploreTimeframe)}
            columns={2}
          />
        </div>
      </div>
    );
  }

  // Step 5: Results View
  if (exploreState.mode === 'results') {
    return (
      <div className="min-h-screen pt-24 pb-12 px-6">
        <div className="max-w-[1600px] mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm mb-8">
            <button onClick={resetExplore} className="text-slate-600 hover:text-slate-900 transition-colors">
              Explore
            </button>
            <span className="text-slate-400">/</span>
            <span className="text-slate-900 font-semibold capitalize">{exploreState.domain}</span>
            <span className="text-slate-400">/</span>
            <span className="text-slate-900 font-semibold capitalize">{exploreState.scope}</span>
            <span className="text-slate-400">/</span>
            <span className="text-slate-900 font-semibold capitalize">{exploreState.metric}</span>
            <span className="text-slate-400">/</span>
            <span className="text-slate-900 font-semibold capitalize">{exploreState.timeframe}</span>
          </div>

          {/* Results Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="p-12 rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">
                  Results View
                </h2>
                <p className="text-lg text-slate-600 mb-8">
                  This is where the actual data visualization and insights would appear.
                </p>
                <div className="space-y-4 text-left max-w-2xl mx-auto">
                  <div className="p-4 rounded-xl bg-white border border-slate-200">
                    <p className="text-sm font-semibold text-slate-900 mb-1">Domain:</p>
                    <p className="text-slate-600 capitalize">{exploreState.domain}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200">
                    <p className="text-sm font-semibold text-slate-900 mb-1">Scope:</p>
                    <p className="text-slate-600 capitalize">{exploreState.scope} {exploreState.scopeId && `(${exploreState.scopeId})`}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200">
                    <p className="text-sm font-semibold text-slate-900 mb-1">Metric:</p>
                    <p className="text-slate-600 capitalize">{exploreState.metric}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200">
                    <p className="text-sm font-semibold text-slate-900 mb-1">Timeframe:</p>
                    <p className="text-slate-600 capitalize">{exploreState.timeframe}</p>
                  </div>
                </div>
                <button
                  onClick={resetExplore}
                  className="mt-8 px-6 py-3 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 transition-colors"
                >
                  Start New Exploration
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // Drill-down view
  if (exploreState.mode === 'drill-down') {
    return (
      <div className="min-h-screen pt-24 pb-12 px-6">
        <div className="max-w-[1600px] mx-auto">
          <button
            onClick={goBackInDrillDown}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back to results</span>
          </button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Drill-Down View</h2>
            <p className="text-slate-600">
              Detailed view of: {exploreState.drillDownPath.join(' → ')}
            </p>
          </motion.div>
        </div>
      </div>
    );
  }

  return null;
}
