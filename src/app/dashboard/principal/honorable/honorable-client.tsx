'use client';

import { useMemo, useState } from 'react';
import { Award, Search, Sparkles, Send, Crown, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Student {
  id: string;
  full_name_ar: string;
  full_name_en: string | null;
  student_number: string;
  grades: { name: string } | null;
  sections: { name: string } | null;
}

interface HonorableRecord {
  id: string;
  occurred_at: string;
  title: string;
  description: string | null;
  category: string;
  honorable_notes: string | null;
  honorable_marked_at: string | null;
  is_honorable: boolean;
  students: Student;
  profiles: { id: string; full_name_ar: string; full_name_en: string | null } | null;
}

interface Props {
  students: Student[];
  initialRecords: HonorableRecord[];
  principalName: string;
}

const CATEGORIES = [
  { value: 'academic_excellence', en: 'Academic Excellence', ar: 'تفوق دراسي', emoji: '🏆' },
  { value: 'leadership', en: 'Leadership', ar: 'قيادة', emoji: '👑' },
  { value: 'kindness', en: 'Kindness', ar: 'لطف وأخلاق', emoji: '💝' },
  { value: 'community_service', en: 'Community Service', ar: 'خدمة المجتمع', emoji: '🤝' },
  { value: 'creativity', en: 'Creativity', ar: 'إبداع', emoji: '🎨' },
  { value: 'perseverance', en: 'Perseverance', ar: 'مثابرة', emoji: '⛰️' },
  { value: 'sportsmanship', en: 'Sportsmanship', ar: 'روح رياضية', emoji: '🏅' },
  { value: 'honorable', en: 'Honorable', ar: 'مشرّف', emoji: '⭐' },
];

export function HonorableClient({ students, initialRecords, principalName }: Props) {
  const [query, setQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [category, setCategory] = useState(CATEGORIES[0].value);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [records, setRecords] = useState<HonorableRecord[]>(initialRecords);
  const [justSavedId, setJustSavedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!query.trim()) return students.slice(0, 12);
    const q = query.toLowerCase();
    return students
      .filter(
        (s) =>
          s.full_name_ar?.toLowerCase().includes(q) ||
          s.full_name_en?.toLowerCase().includes(q) ||
          s.student_number?.includes(q)
      )
      .slice(0, 12);
  }, [students, query]);

  const submit = async () => {
    if (!selectedStudent || !title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/principal/honorable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: selectedStudent.id,
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          honorable_notes: notes.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        alert(json.error || 'Failed to save');
        return;
      }
      setRecords((r) => [json.record, ...r]);
      setJustSavedId(json.record.id);
      setTitle('');
      setDescription('');
      setNotes('');
      setSelectedStudent(null);
      setTimeout(() => setJustSavedId(null), 4000);
    } finally {
      setSubmitting(false);
    }
  };

  const cat = CATEGORIES.find((c) => c.value === category) || CATEGORIES[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-rose-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Hero */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-rose-500 to-purple-600 p-6 md:p-10 text-white shadow-xl"
        >
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_top_left,white,transparent_60%)]" />
          <div className="relative flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-2 text-amber-100 text-sm">
                <Crown className="w-4 h-4" />
                <span>Principal · {principalName}</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                Honorable Behavior · لوحة الشرف
              </h1>
              <p className="mt-2 text-white/85 max-w-xl">
                Recognize a student. The award stays on their profile across every academic year.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/15 backdrop-blur px-5 py-3">
              <Award className="w-8 h-8" />
              <div>
                <div className="text-2xl font-bold leading-none">{records.length}</div>
                <div className="text-xs text-white/80">honorable awards</div>
              </div>
            </div>
          </div>
        </motion.header>

        <div className="grid lg:grid-cols-5 gap-6 mt-6">
          {/* Compose card */}
          <section className="lg:col-span-3 bg-white rounded-3xl shadow-sm border border-amber-100 p-6">
            <h2 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Award an honorable behavior
            </h2>

            {/* Student picker */}
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
              Student
            </label>
            {selectedStudent ? (
              <div className="flex items-center justify-between rounded-2xl border-2 border-amber-300 bg-amber-50 p-3 mb-4">
                <div>
                  <div className="font-semibold text-slate-800">{selectedStudent.full_name_ar}</div>
                  <div className="text-xs text-slate-500">
                    #{selectedStudent.student_number} · {selectedStudent.grades?.name} ·{' '}
                    {selectedStudent.sections?.name}
                  </div>
                </div>
                <button
                  className="text-xs text-amber-700 hover:underline"
                  onClick={() => setSelectedStudent(null)}
                >
                  change
                </button>
              </div>
            ) : (
              <>
                <div className="relative mb-2">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by name or student number…"
                    className="w-full rounded-2xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-2 mb-4 max-h-56 overflow-y-auto">
                  {filtered.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSelectedStudent(s)}
                      className="text-left rounded-xl border border-slate-200 hover:border-amber-300 hover:bg-amber-50 p-2.5 transition"
                    >
                      <div className="text-sm font-medium text-slate-800 truncate">
                        {s.full_name_ar}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        #{s.student_number} · {s.grades?.name}
                      </div>
                    </button>
                  ))}
                  {filtered.length === 0 && (
                    <div className="col-span-2 text-center text-sm text-slate-400 py-6">
                      No matches
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Category chips */}
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
              Category
            </label>
            <div className="flex flex-wrap gap-2 mb-4">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setCategory(c.value)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition ${
                    category === c.value
                      ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-amber-300'
                  }`}
                >
                  <span className="mr-1">{c.emoji}</span> {c.en}
                </button>
              ))}
            </div>

            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`${cat.emoji} e.g. Outstanding leadership during assembly`}
              className="w-full rounded-2xl border border-slate-200 px-3 py-2.5 mb-3 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none"
              maxLength={140}
            />

            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What did the student do?"
              className="w-full rounded-2xl border border-slate-200 px-3 py-2.5 mb-3 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none"
            />

            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
              Principal's note (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Personal note that will live on the student's profile…"
              className="w-full rounded-2xl border border-slate-200 px-3 py-2.5 mb-4 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none"
            />

            <button
              onClick={submit}
              disabled={!selectedStudent || !title.trim() || submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-2xl transition shadow-md"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Award honorable
                </>
              )}
            </button>
          </section>

          {/* Recent wall */}
          <section className="lg:col-span-2">
            <h2 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Recent honors
            </h2>
            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {records.map((r) => (
                  <motion.article
                    key={r.id}
                    layout
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`rounded-2xl p-4 border bg-white shadow-sm transition ${
                      justSavedId === r.id
                        ? 'border-amber-400 ring-2 ring-amber-100'
                        : 'border-slate-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-800 truncate">
                          {r.students.full_name_ar}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          #{r.students.student_number} · {r.students.grades?.name} ·{' '}
                          {r.students.sections?.name}
                        </div>
                      </div>
                      {justSavedId === r.id && (
                        <CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0" />
                      )}
                    </div>
                    <p className="mt-2 text-sm text-slate-700 font-medium">{r.title}</p>
                    {r.description && (
                      <p className="mt-1 text-xs text-slate-500 line-clamp-3">{r.description}</p>
                    )}
                    {r.honorable_notes && (
                      <p className="mt-2 text-[11px] italic text-amber-700 border-l-2 border-amber-300 pl-2">
                        {r.honorable_notes}
                      </p>
                    )}
                    <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400">
                      <span>{new Date(r.occurred_at).toLocaleDateString()}</span>
                      <span>by {r.profiles?.full_name_ar || 'Principal'}</span>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
              {records.length === 0 && (
                <div className="text-center text-sm text-slate-400 py-12 bg-white rounded-2xl border border-dashed">
                  No honorable awards yet.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
