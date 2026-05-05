'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Activity, ChevronRight, Filter, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useTranslation } from '@/lib/i18n';

interface Incident {
  id: string;
  studentName: string;
  initials: string;
  incidentType: string;
  time: string;
  severity: 1 | 2 | 3;
  status: 'pending' | 'in_progress' | 'resolved';
  type: 'positive' | 'negative';
}

interface IncidentListProps {
  incidents: Incident[];
  isLoading?: boolean;
  onIncidentClick?: (id: string) => void;
}

export function IncidentList({ incidents, isLoading = false, onIncidentClick }: IncidentListProps) {
  const { t, language } = useLanguage();
  const [filter, setFilter] = useState<'all' | 'positive' | 'negative'>('all');
  const [search, setSearch] = useState<'all' | 'positive' | 'negative'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredIncidents = incidents.filter((incident) => {
    const matchesFilter = filter === 'all' || incident.type === filter;
    const matchesSearch = incident.studentName.toLowerCase().includes(search.toLowerCase()) ||
                         incident.incidentType.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getSeverityStyles = (severity: 1 | 2 | 3) => {
    switch (severity) {
      case 1:
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          text: 'text-blue-700',
          badge: 'bg-gradient-to-br from-blue-500 to-cyan-600',
        };
      case 2:
        return {
          bg: 'bg-orange-50',
          border: 'border-orange-200',
          text: 'text-orange-700',
          badge: 'bg-gradient-to-br from-orange-500 to-red-500',
        };
      case 3:
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-700',
          badge: 'bg-gradient-to-br from-red-600 to-rose-700',
        };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-orange-500" />;
      case 'in_progress':
        return <Activity className="w-4 h-4 text-blue-500" />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-slate-200 rounded-xl" />
              <div className="flex-1">
                <div className="h-4 bg-slate-200 rounded w-32 mb-2" />
                <div className="h-3 bg-slate-200 rounded w-48" />
              </div>
              <div className="w-12 h-12 bg-slate-200 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search incidents..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none transition-all"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2">
          {(['all', 'positive', 'negative'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'px-4 py-2.5 rounded-xl font-semibold text-sm transition-all',
                filter === f
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
              )}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Incident List */}
      {filteredIncidents.length === 0 ? (
        <div className="bg-slate-50 rounded-2xl p-12 text-center">
          <Filter className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 font-semibold">{t.dashboard.noIncidentsFound}</p>
          <p className="text-sm text-slate-500 mt-1">{t.dashboard.tryAdjustingFilters}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredIncidents.map((incident, index) => {
            const styles = getSeverityStyles(incident.severity);
            return (
              <motion.div
                key={incident.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => onIncidentClick?.(incident.id)}
                className={cn(
                  'group flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300 hover:scale-[1.01] cursor-pointer hover:shadow-md',
                  styles.bg,
                  styles.border
                )}
              >
                {/* Student Avatar */}
                <div className={cn(
                  'flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-base shadow-md',
                  styles.badge
                )}>
                  {incident.initials}
                </div>

                {/* Incident Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-900 truncate text-base mb-0.5">
                    {incident.studentName}
                  </div>
                  <div className={cn('text-sm font-semibold truncate', styles.text)}>
                    {incident.incidentType}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-500">{incident.time}</span>
                    <span className="text-slate-300">•</span>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(incident.status)}
                      <span className="text-xs font-medium text-slate-600 capitalize">
                        {incident.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Severity Badge */}
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl text-white shadow-md',
                    styles.badge
                  )}>
                    {incident.severity}
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all duration-300" />
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
