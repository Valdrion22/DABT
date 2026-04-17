'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, AlertTriangle, Calendar, User } from 'lucide-react';
import { useState } from 'react';
import type { BehaviorRecord } from '@/lib/types/behavior-records';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  student: {
    id: number;
    name: string;
    nameAr: string;
    grade: string;
    section: string;
  };
  stars: BehaviorRecord[];
  faults: BehaviorRecord[];
}

export function StudentDetailSheet({ isOpen, onClose, student, stars, faults }: Props) {
  const [selectedRecord, setSelectedRecord] = useState<BehaviorRecord | null>(null);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] flex flex-col"
          >
            <div className="bg-white rounded-t-[32px] shadow-2xl flex flex-col max-h-full">
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-zinc-300 rounded-full" />
              </div>

              {/* Header */}
              <div className="px-6 py-4 border-b border-zinc-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center">
                      <span className="text-xl font-bold text-purple-700">
                        {student.nameAr.charAt(0)}
                        {student.nameAr.charAt(student.nameAr.indexOf(' ') + 1)}
                      </span>
                    </div>
                    
                    {/* Info */}
                    <div>
                      <h2 className="text-xl font-bold text-zinc-900" dir="rtl">
                        {student.nameAr}
                      </h2>
                      <p className="text-sm text-zinc-500">
                        Grade {student.grade}-{student.section}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={onClose}
                    className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-colors"
                  >
                    <X className="w-5 h-5 text-zinc-700" />
                  </button>
                </div>

                {/* Stats */}
                <div className="flex gap-4 mt-4">
                  <div className="flex-1 p-3 rounded-2xl bg-green-50 border border-green-200">
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-green-600 fill-green-600" />
                      <span className="text-2xl font-bold text-green-700">{stars.length}</span>
                    </div>
                    <p className="text-xs text-green-600 font-medium mt-1">Stars</p>
                  </div>
                  <div className="flex-1 p-3 rounded-2xl bg-orange-50 border border-orange-200">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-orange-600" />
                      <span className="text-2xl font-bold text-orange-700">{faults.length}</span>
                    </div>
                    <p className="text-xs text-orange-600 font-medium mt-1">Faults</p>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                {/* Stars Section */}
                {stars.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-bold text-zinc-700 uppercase tracking-wide mb-3">
                      Stars ({stars.length})
                    </h3>
                    <div className="space-y-2">
                      {stars.map((star) => (
                        <motion.button
                          key={star.id}
                          onClick={() => setSelectedRecord(star)}
                          className="w-full p-4 rounded-2xl bg-green-50 border border-green-200 hover:bg-green-100 transition-colors text-left"
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                              <Star className="w-5 h-5 text-white fill-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-zinc-900 text-sm" dir="rtl">
                                {star.reason_ar}
                              </p>
                              <p className="text-xs text-zinc-600 mt-1">
                                {star.category} • {formatDate(star.assigned_at)}
                              </p>
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Faults Section */}
                {faults.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-zinc-700 uppercase tracking-wide mb-3">
                      Faults ({faults.length})
                    </h3>
                    <div className="space-y-2">
                      {faults.map((fault) => (
                        <motion.button
                          key={fault.id}
                          onClick={() => setSelectedRecord(fault)}
                          className="w-full p-4 rounded-2xl bg-orange-50 border border-orange-200 hover:bg-orange-100 transition-colors text-left"
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center flex-shrink-0">
                              <AlertTriangle className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-zinc-900 text-sm" dir="rtl">
                                {fault.reason_ar}
                              </p>
                              <p className="text-xs text-zinc-600 mt-1">
                                {fault.category} • {formatDate(fault.assigned_at)}
                              </p>
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {stars.length === 0 && faults.length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-zinc-100 mx-auto mb-4 flex items-center justify-center">
                      <Star className="w-8 h-8 text-zinc-400" />
                    </div>
                    <p className="text-zinc-500">No behavior records yet</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Detail Modal */}
          <AnimatePresence>
            {selectedRecord && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSelectedRecord(null)}
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md z-[60]"
                >
                  <div className="bg-white rounded-[32px] shadow-2xl p-6 max-h-[80vh] overflow-y-auto">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        selectedRecord.type === 'star' 
                          ? 'bg-green-500' 
                          : 'bg-orange-500'
                      }`}>
                        {selectedRecord.type === 'star' ? (
                          <Star className="w-6 h-6 text-white fill-white" />
                        ) : (
                          <AlertTriangle className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <button
                        onClick={() => setSelectedRecord(null)}
                        className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-colors"
                      >
                        <X className="w-5 h-5 text-zinc-700" />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="space-y-6">
                      {/* Category */}
                      <div>
                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-2">
                          Category
                        </p>
                        <p className="text-lg font-semibold text-zinc-900">
                          {selectedRecord.category}
                        </p>
                        <p className="text-sm text-zinc-600" dir="rtl">
                          {selectedRecord.category_ar}
                        </p>
                      </div>

                      {/* Reason */}
                      <div>
                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-2">
                          Reason
                        </p>
                        <p className="text-base text-zinc-900" dir="rtl">
                          {selectedRecord.reason_ar}
                        </p>
                        <p className="text-sm text-zinc-600 mt-1">
                          {selectedRecord.reason}
                        </p>
                      </div>

                      {/* Assigned By */}
                      <div>
                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-2">
                          Assigned By
                        </p>
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-50">
                          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                            <User className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-zinc-900" dir="rtl">
                              {selectedRecord.assigned_by_ar}
                            </p>
                            <p className="text-xs text-zinc-600">
                              {selectedRecord.assigned_by}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Date */}
                      <div>
                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-2">
                          Date
                        </p>
                        <div className="flex items-center gap-2 text-zinc-900">
                          <Calendar className="w-5 h-5 text-zinc-400" />
                          <span className="font-medium">
                            {new Date(selectedRecord.assigned_at).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <p className="text-sm text-zinc-500 mt-1">
                          {formatDate(selectedRecord.assigned_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
}
