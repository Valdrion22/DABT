'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Award, ThumbsUp, AlertTriangle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface BehaviorRecord {
  id: string;
  occurred_at: string;
  behavior_type: 'positive' | 'negative';
  category: string;
  severity: string;
  title: string;
  description: string | null;
  is_honorable: boolean;
  honorable_notes: string | null;
  honorable_marked_at: string | null;
  academic_year_id: string | null;
  academic_years: { year_label: string } | null;
  profiles: { full_name_ar: string; full_name_en: string | null } | null;
}

interface Props {
  studentId: string;
  /** Optional: limit the visible records. If omitted, shows everything. */
  limit?: number;
}

/**
 * Lifetime behavior timeline for a student. Pulls every record across all
 * academic years, surfaces honorable awards prominently, and groups by year.
 */
export function StudentBehaviorTimeline({ studentId, limit }: Props) {
  const [records, setRecords] = useState<BehaviorRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'honorable' | 'positive' | 'negative'>('all');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const supabase = createClient();
      let q = supabase
        .from('behavior_records')
        .select(`
          id, occurred_at, behavior_type, category, severity, title, description,
          is_honorable, honorable_notes, honorable_marked_at, academic_year_id,
          academic_years ( year_label ),
          profiles!behavior_records_recorded_by_fkey ( full_name_ar, full_name_en )
        `)
        .eq('student_id', studentId)
        .order('occurred_at', { ascending: false });
      if (limit) q = q.limit(limit);

      const { data, error } = await q;
      if (cancelled) return;
      if (error) {
        console.error('Behavior timeline error:', error);
        setRecords([]);
      } else {
        setRecords((data || []) as any);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [studentId, limit]);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (filter === 'all') return true;
      if (filter === 'honorable') return r.is_honorable;
      return r.behavior_type === filter;
    });
  }, [records, filter]);

  const honorableCount = records.filter((r) => r.is_honorable).length;
  const positiveCount = records.filter((r) => r.behavior_type === 'positive').length;
  const negativeCount = records.filter((r) => r.behavior_type === 'negative').length;

  // Group by academic year for the timeline rail.
  const grouped = useMemo(() => {
    const map = new Map<string, BehaviorRecord[]>();
    filtered.forEach((r) => {
      const key = r.academic_years?.year_label || 'Unspecified';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(r);
    });
    return Array.from(map.entries());
  }, [filtered]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        Loading behavior history…
      </div>
    );
  }

  return (
    <section className="space-y-4">
      {/* Stat strip */}
      <div className="grid grid-cols-3 gap-3">
        <Stat
          icon={<Award className="w-5 h-5" />}
          label="Honorable"
          value={honorableCount}
          accent="from-amber-500 to-rose-500"
        />
        <Stat
          icon={<ThumbsUp className="w-5 h-5" />}
          label="Positive"
          value={positiveCount}
          accent="from-emerald-500 to-teal-500"
        />
        <Stat
          icon={<AlertTriangle className="w-5 h-5" />}
          label="Concerns"
          value={negativeCount}
          accent="from-rose-500 to-orange-500"
        />
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'honorable', 'positive', 'negative'] as const).map((k) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
              filter === k
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            {k.charAt(0).toUpperCase() + k.slice(1)}
          </button>
        ))}
      </div>

      {/* Timeline grouped by year */}
      {grouped.length === 0 && (
        <div className="text-center text-sm text-slate-400 py-12 bg-white rounded-2xl border border-dashed">
          No behavior records yet.
        </div>
      )}

      {grouped.map(([year, items]) => (
        <div key={year}>
          <div className="flex items-center gap-2 mb-2">
            <div className="text-xs font-bold tracking-wide text-slate-500 uppercase">{year}</div>
            <div className="flex-1 h-px bg-slate-200" />
            <div className="text-[10px] text-slate-400">{items.length} record{items.length === 1 ? '' : 's'}</div>
          </div>
          <ol className="relative border-l-2 border-slate-100 ml-2 space-y-3">
            {items.map((r, i) => (
              <motion.li
                key={r.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02 }}
                className="ml-4"
              >
                <span
                  className={`absolute -left-[7px] mt-1.5 flex w-3 h-3 rounded-full ring-2 ring-white ${
                    r.is_honorable
                      ? 'bg-amber-500'
                      : r.behavior_type === 'positive'
                      ? 'bg-emerald-500'
                      : 'bg-rose-500'
                  }`}
                />
                <article
                  className={`rounded-2xl border p-4 ${
                    r.is_honorable
                      ? 'border-amber-300 bg-gradient-to-br from-amber-50 to-rose-50'
                      : 'border-slate-100 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {r.is_honorable && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-amber-700 bg-amber-100 rounded-full px-2 py-0.5">
                            <Award className="w-3 h-3" /> Honorable
                          </span>
                        )}
                        <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">
                          {r.category.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h4 className="mt-1 font-semibold text-slate-800">{r.title}</h4>
                      {r.description && (
                        <p className="mt-1 text-sm text-slate-600">{r.description}</p>
                      )}
                      {r.honorable_notes && (
                        <p className="mt-2 text-xs italic text-amber-800 border-l-2 border-amber-300 pl-2">
                          {r.honorable_notes}
                        </p>
                      )}
                    </div>
                    <time className="text-[11px] text-slate-400 flex-shrink-0">
                      {new Date(r.occurred_at).toLocaleDateString()}
                    </time>
                  </div>
                  {r.profiles && (
                    <div className="mt-2 text-[10px] text-slate-400">
                      by {r.profiles.full_name_ar || r.profiles.full_name_en}
                    </div>
                  )}
                </article>
              </motion.li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  );
}

function Stat({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className={`rounded-2xl p-4 text-white bg-gradient-to-br ${accent} shadow-sm`}>
      <div className="flex items-center justify-between">
        <div className="opacity-90">{icon}</div>
        <div className="text-2xl font-bold leading-none">{value}</div>
      </div>
      <div className="mt-2 text-xs font-medium opacity-90">{label}</div>
    </div>
  );
}
