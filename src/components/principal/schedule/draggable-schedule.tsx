'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GripVertical,
  Clock,
  MapPin,
  Users,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── TYPES ────────────────────────────────────────────────────────────────

interface SchedulePeriod {
  id: number;
  periodNumber: number;
  subject: string;
  class: string;
  startTime: string;
  endTime: string;
  teacherId: number;
  teacherName: string;
  room: string;
  status: 'completed' | 'current' | 'upcoming';
}

interface DraggableScheduleProps {
  teacherName: string;
  schedule: SchedulePeriod[];
  onSwap: (period1Id: number, period2Id: number, type: 'temporary' | 'permanent') => void;
}

// ─── COMPONENT ────────────────────────────────────────────────────────────

export function DraggableSchedule({
  teacherName,
  schedule,
  onSwap,
}: DraggableScheduleProps) {
  const [draggedPeriod, setDraggedPeriod] = useState<SchedulePeriod | null>(null);
  const [dropTarget, setDropTarget] = useState<SchedulePeriod | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [swapType, setSwapType] = useState<'temporary' | 'permanent'>('temporary');
  const [isSwapping, setIsSwapping] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleDragStart = (period: SchedulePeriod) => {
    setDraggedPeriod(period);
  };

  const handleDragOver = (period: SchedulePeriod) => {
    if (draggedPeriod && draggedPeriod.id !== period.id) {
      setDropTarget(period);
    }
  };

  const handleDragEnd = () => {
    if (draggedPeriod && dropTarget) {
      setShowConfirmModal(true);
    } else {
      setDraggedPeriod(null);
      setDropTarget(null);
    }
  };

  const handleConfirmSwap = async () => {
    setIsSwapping(true);

    if (draggedPeriod && dropTarget) {
      onSwap(draggedPeriod.id, dropTarget.id, swapType);
    }
    
    setIsSwapping(false);
    setShowSuccess(true);
    
    // Auto close after success
    setTimeout(() => {
      setShowConfirmModal(false);
      setShowSuccess(false);
      setDraggedPeriod(null);
      setDropTarget(null);
    }, 2000);
  };

  const handleCancelSwap = () => {
    setShowConfirmModal(false);
    setDraggedPeriod(null);
    setDropTarget(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 border-green-300';
      case 'current':
        return 'bg-blue-100 border-blue-300 ring-2 ring-blue-500';
      case 'upcoming':
        return 'bg-slate-50 border-slate-200';
      default:
        return 'bg-slate-50 border-slate-200';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <div className="flex items-center gap-1 text-green-600 bg-green-100 px-2 py-1 rounded-full text-xs font-medium">
            <CheckCircle2 className="w-3 h-3" />
            Done
          </div>
        );
      case 'current':
        return (
          <div className="flex items-center gap-1 text-blue-600 bg-blue-100 px-2 py-1 rounded-full text-xs font-medium">
            <Clock className="w-3 h-3" />
            Now
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-8 py-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{teacherName}&apos;s Schedule</h2>
            <p className="text-purple-100 text-sm mt-1">
              Drag and drop periods to swap them
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
            <Sparkles className="w-5 h-5" />
            <span className="text-sm font-medium">Drag & Drop Enabled</span>
          </div>
        </div>
      </div>

      {/* Schedule List */}
      <div className="p-8">
        <div className="space-y-3">
          {schedule.map((period, index) => {
            const isDragged = draggedPeriod?.id === period.id;
            const isDropTarget = dropTarget?.id === period.id;
            const isFree = period.subject === 'Free';

            return (
              <motion.div
                key={period.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                draggable={!isFree}
                onDragStart={() => handleDragStart(period)}
                onDragOver={e => {
                  e.preventDefault();
                  handleDragOver(period);
                }}
                onDragEnd={handleDragEnd}
                className={cn(
                  'relative rounded-2xl border-2 transition-all',
                  getStatusColor(period.status),
                  isDragged && 'opacity-50 scale-95',
                  isDropTarget && 'ring-2 ring-purple-500 ring-offset-2',
                  !isFree && 'cursor-grab active:cursor-grabbing',
                  isFree && 'opacity-60'
                )}
              >
                <div className="p-4 flex items-center gap-4">
                  {/* Drag Handle */}
                  {!isFree && (
                    <div className="text-slate-400">
                      <GripVertical className="w-5 h-5" />
                    </div>
                  )}

                  {/* Period Number */}
                  <div className="flex-shrink-0">
                    <div
                      className={cn(
                        'w-14 h-14 rounded-xl flex items-center justify-center font-bold text-lg',
                        isFree
                          ? 'bg-slate-200 text-slate-500'
                          : 'bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/50'
                      )}
                    >
                      {period.periodNumber}
                    </div>
                  </div>

                  {/* Period Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-slate-900 text-lg">
                        {period.subject}
                      </h3>
                      {getStatusBadge(period.status)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-600">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {period.class}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {period.room}
                      </div>
                    </div>
                  </div>

                  {/* Time */}
                  <div className="text-right flex-shrink-0">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {period.startTime} - {period.endTime}
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                      {period.startTime === '07:25' && period.endTime === '08:05' && '40 min'}
                      {period.startTime === '08:10' && period.endTime === '08:50' && '40 min'}
                      {period.startTime === '08:55' && period.endTime === '09:35' && '40 min'}
                      {period.startTime === '09:40' && period.endTime === '10:20' && '40 min'}
                      {period.startTime === '10:50' && period.endTime === '11:30' && '40 min'}
                      {period.startTime === '11:35' && period.endTime === '12:15' && '40 min'}
                    </p>
                  </div>
                </div>

                {/* Drop Indicator */}
                {isDropTarget && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-purple-500/10 rounded-2xl border-2 border-dashed border-purple-500 flex items-center justify-center"
                  >
                    <div className="bg-purple-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
                      Drop here to swap
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Instructions */}
        <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 mb-1">How to swap periods</p>
              <p className="text-sm text-slate-600">
                Drag any period card and drop it on another period to swap them. 
                Free periods cannot be swapped. The swap will be confirmed before applying.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && draggedPeriod && dropTarget && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={handleCancelSwap}
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div
                className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
                onClick={e => e.stopPropagation()}
              >
                {/* Success State */}
                {showSuccess ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-12 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                      className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/50"
                    >
                      <CheckCircle2 className="w-12 h-12 text-white" />
                    </motion.div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">
                      Swap Confirmed!
                    </h2>
                    <p className="text-slate-600">
                      Period {draggedPeriod.periodNumber} and Period {dropTarget.periodNumber} have been swapped
                    </p>
                  </motion.div>
                ) : (
                  <>
                    {/* Header */}
                    <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-8 py-6 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-2xl font-bold">Confirm Swap</h2>
                          <p className="text-purple-100 text-sm mt-1">
                            Review the changes before confirming
                          </p>
                        </div>
                        <button
                          onClick={handleCancelSwap}
                          className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-8">
                      {/* Swap Visualization */}
                      <div className="flex items-center justify-center gap-4 mb-6">
                        {/* Period 1 */}
                        <div className="flex-1 bg-blue-50 rounded-2xl p-4 border-2 border-blue-200">
                          <div className="text-center mb-2">
                            <span className="text-sm text-blue-600 font-medium">
                              Period {draggedPeriod.periodNumber}
                            </span>
                          </div>
                          <div className="bg-white rounded-xl p-3 shadow-sm">
                            <p className="font-semibold text-slate-900 text-center">
                              {draggedPeriod.subject}
                            </p>
                            <p className="text-sm text-slate-500 text-center">
                              {draggedPeriod.class}
                            </p>
                          </div>
                        </div>

                        {/* Arrow */}
                        <div className="flex flex-col items-center gap-2">
                          <ArrowRight className="w-6 h-6 text-purple-500" />
                          <ArrowRight className="w-6 h-6 text-purple-500 rotate-180" />
                        </div>

                        {/* Period 2 */}
                        <div className="flex-1 bg-purple-50 rounded-2xl p-4 border-2 border-purple-200">
                          <div className="text-center mb-2">
                            <span className="text-sm text-purple-600 font-medium">
                              Period {dropTarget.periodNumber}
                            </span>
                          </div>
                          <div className="bg-white rounded-xl p-3 shadow-sm">
                            <p className="font-semibold text-slate-900 text-center">
                              {dropTarget.subject}
                            </p>
                            <p className="text-sm text-slate-500 text-center">
                              {dropTarget.class}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Swap Type */}
                      <h3 className="font-semibold text-slate-900 mb-3">
                        Swap Type
                      </h3>
                      <div className="grid grid-cols-2 gap-3 mb-6">
                        <button
                          onClick={() => setSwapType('temporary')}
                          className={cn(
                            'p-4 rounded-xl border-2 transition-all',
                            swapType === 'temporary'
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-slate-200 hover:border-slate-300'
                          )}
                        >
                          <p className="font-semibold">Today Only</p>
                          <p className="text-sm text-slate-500 mt-1">
                            Temporary swap
                          </p>
                        </button>
                        <button
                          onClick={() => setSwapType('permanent')}
                          className={cn(
                            'p-4 rounded-xl border-2 transition-all',
                            swapType === 'permanent'
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-slate-200 hover:border-slate-300'
                          )}
                        >
                          <p className="font-semibold">Permanent</p>
                          <p className="text-sm text-slate-500 mt-1">
                            All future classes
                          </p>
                        </button>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <button
                          onClick={handleCancelSwap}
                          className="flex-1 px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleConfirmSwap}
                          disabled={isSwapping}
                          className="flex-1 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:shadow-lg hover:shadow-purple-500/50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {isSwapping ? (
                            <>
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                              />
                              Swapping...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-5 h-5" />
                              Confirm Swap
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}