/**
 * Analytics Tab - Principal Dashboard
 * 
 * Data-driven insights and trends
 * Premium iOS 17-inspired design with real API integration
 * 
 * @version 2.0.0
 */

'use client';

import { memo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, 
  AlertCircle,
  Lightbulb,
  Download,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Users,
  LogOut,
  Flag,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '@/lib/contexts/auth-context';
import { principalApiService } from '@/lib/services/principal-api.service';
import { useTranslation, useLanguage } from '@/lib/i18n-stub';

type TimeRange = 'week' | 'month' | 'year';

export const AnalyticsTab = memo(function AnalyticsTab() {
  const { language } = useLanguage();
  const { t } = useTranslation();
  const { session } = useAuth();
  const [timeRange, setTimeRange] = useState<TimeRange>('week');
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  // Fetch analytics data
  const fetchAnalytics = async () => {
    if (!session?.schoolId) return;
    
    setIsLoading(true);
    try {
      const data = await principalApiService.getAnalytics(session.schoolId, timeRange);
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [session?.schoolId, timeRange]);

  const handleExport = (format: 'pdf' | 'csv' | 'ministry') => {
    console.log('Export as:', format);
    // TODO: Implement export functionality
    alert(`${t('analytics.exportAs')} ${format.toUpperCase()} - ${t('analytics.comingSoon')}!`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <motion.div
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-slate-600 font-semibold">{t('analytics.loadingAnalytics')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{t('analytics.title')}</h2>
          <p className="text-sm text-slate-500 mt-1">{t('analytics.subtitle')}</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-slate-600" />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as TimeRange)}
              className="px-4 py-2 rounded-xl border border-slate-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
            >
              <option value="week">{t('analytics.thisWeek')}</option>
              <option value="month">{t('analytics.thisMonth')}</option>
              <option value="year">{t('analytics.thisYear')}</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => handleExport('pdf')}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {t('analytics.exportPDF')}
            </button>
            <button
              onClick={() => handleExport('csv')}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {t('analytics.exportCSV')}
            </button>
            <button
              onClick={() => handleExport('ministry')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white text-sm font-semibold transition-all shadow-lg shadow-green-500/30 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {t('analytics.ministryFormat')}
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-[20px] bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-white shadow-sm">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <h3 className="text-sm font-semibold text-blue-600 uppercase mb-2">{t('analytics.avgAttendance')}</h3>
          <p className="text-3xl font-bold text-blue-900">{stats?.attendance?.average?.toFixed(1) || '0.0'}%</p>
          <p className="text-xs text-blue-600 mt-2">+2.3% {t('analytics.fromLastPeriod')}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-[20px] bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-white shadow-sm">
              <LogOut className="w-6 h-6 text-orange-600" />
            </div>
            <Activity className="w-5 h-5 text-orange-600" />
          </div>
          <h3 className="text-sm font-semibold text-orange-600 uppercase mb-2">{t('analytics.totalExits')}</h3>
          <p className="text-3xl font-bold text-orange-900">{stats?.exits?.total || 0}</p>
          <p className="text-xs text-orange-600 mt-2">{stats?.exits?.approved || 0} {t('analytics.approved')}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 rounded-[20px] bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-white shadow-sm">
              <Flag className="w-6 h-6 text-purple-600" />
            </div>
            <AlertCircle className="w-5 h-5 text-red-600" />
          </div>
          <h3 className="text-sm font-semibold text-purple-600 uppercase mb-2">{t('analytics.behaviorIssues')}</h3>
          <p className="text-3xl font-bold text-purple-900">
            {stats?.behavior?.byType?.reduce((sum: number, item: any) => sum + item.count, 0) || 0}
          </p>
          <p className="text-xs text-purple-600 mt-2">This {timeRange}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-6 rounded-[20px] bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-white shadow-sm">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <h3 className="text-sm font-semibold text-green-600 uppercase mb-2">{t('analytics.performance')}</h3>
          <p className="text-3xl font-bold text-green-900">{t('analytics.excellent')}</p>
          <p className="text-xs text-green-600 mt-2">{t('analytics.overallRating')}</p>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Chart */}
        <div className="p-6 rounded-[20px] bg-white border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-blue-100">
              <Activity className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">{t('analytics.attendanceTrend')}</h3>
              <p className="text-sm text-slate-500">{t('analytics.dailyRates')}</p>
            </div>
          </div>
          <div className="text-center py-12 text-slate-400">
            <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>{t('analytics.chartComingSoon')}</p>
            <p className="text-sm mt-2">{t('analytics.dataAvailable')}</p>
          </div>
        </div>

        {/* Behavior Chart */}
        <div className="p-6 rounded-[20px] bg-white border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-purple-100">
              <Flag className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">{t('analytics.behaviorIncidents')}</h3>
              <p className="text-sm text-slate-500">{t('analytics.bySeverity')}</p>
            </div>
          </div>
          <div className="text-center py-12 text-slate-400">
            <PieChart className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>{t('analytics.chartComingSoon')}</p>
            <p className="text-sm mt-2">{t('analytics.dataAvailable')}</p>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-6 h-6 text-yellow-500" />
          <h3 className="text-xl font-bold text-slate-900">{t('analytics.aiInsights')}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-5 rounded-xl bg-blue-50 border border-blue-200"
          >
            <div className="flex gap-3">
              <div className="p-2 rounded-lg bg-blue-100 flex-shrink-0">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-blue-900 mb-1">{t('analytics.attendanceImproving')}</h4>
                <p className="text-sm text-slate-700 mb-2">
                  {t('analytics.attendanceIncrease')}
                </p>
                <p className="text-sm text-slate-600 italic flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  {t('analytics.continueStrategies')}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-5 rounded-xl bg-orange-50 border border-orange-200"
          >
            <div className="flex gap-3">
              <div className="p-2 rounded-lg bg-orange-100 flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h4 className="font-semibold text-orange-900 mb-1">{t('analytics.peakExitTimes')}</h4>
                <p className="text-sm text-slate-700 mb-2">
                  {t('analytics.mostExitsDuring')}
                </p>
                <p className="text-sm text-slate-600 italic flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  {t('analytics.considerSupervision')}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Coming Soon Notice */}
      <div className="p-6 rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-white shadow-sm">
            <BarChart3 className="w-6 h-6 text-violet-600" />
          </div>
          <div>
            <h3 className="font-bold text-violet-900 mb-2">{t('analytics.advancedAnalytics')}</h3>
            <p className="text-sm text-slate-700 mb-3">
              {t('analytics.workingOnVisualizations')}
            </p>
            <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
              <li>{t('analytics.interactiveCharts')}</li>
              <li>{t('analytics.classComparison')}</li>
              <li>{t('analytics.predictiveAnalytics')}</li>
              <li>{t('analytics.customReportBuilder')}</li>
              <li>{t('analytics.automatedReports')}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
});
