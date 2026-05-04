/**
 * Emergency Locate Result Sheet
 * Shows instant student location for emergency situations
 */

'use client';

import { SheetContainer } from './sheet-container';
import { Student } from '@/lib/scanner/types';
import { motion } from 'framer-motion';
import { MapPin, Clock, User, AlertTriangle } from 'lucide-react';

export interface EmergencyLocateResultSheetProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  locationInfo: {
    currentLocation: string;
    teacherName: string;
    sinceWhen: string;
    isOutside: boolean;
    isAbsent: boolean;
    responseTimeMs: number;
  };
  onNotifyTeacher?: () => void;
}

export function EmergencyLocateResultSheet({
  isOpen,
  onClose,
  student,
  locationInfo,
  onNotifyTeacher,
}: EmergencyLocateResultSheetProps) {
  return (
    <SheetContainer isOpen={isOpen} onClose={onClose} initialHeight="half">
      <div className="pb-6">
        {/* Emergency Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-6"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-3">
            <MapPin className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900 mb-1">
            موقع الطالب
          </h2>
          <p className="text-xs text-zinc-500">Emergency Location</p>
        </motion.div>

        {/* Student Info - LARGE */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-300 rounded-2xl"
        >
          <h3 className="text-3xl font-bold text-purple-900 mb-2">
            {student.fullNameAr}
          </h3>
          {student.fullNameEn && (
            <p className="text-lg text-purple-700">{student.fullNameEn}</p>
          )}
          <p className="text-sm text-purple-600 mt-2">
            الصف {student.grade} {student.section}
          </p>
        </motion.div>

        {/* Location Status */}
        {locationInfo.isAbsent ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="p-6 bg-red-50 border-2 border-red-300 rounded-2xl mb-6"
          >
            <div className="text-center">
              <AlertTriangle className="w-12 h-12 text-red-600 mx-auto mb-3" />
              <p className="text-2xl font-bold text-red-900 mb-2">
                غائب اليوم
              </p>
              <p className="text-sm text-red-700">
                لم يتم تسجيل حضور الطالب اليوم
              </p>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Current Location - BIG TEXT */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className={`p-6 rounded-2xl border-2 mb-4 ${
                locationInfo.isOutside
                  ? 'bg-orange-50 border-orange-300'
                  : 'bg-green-50 border-green-300'
              }`}
            >
              <div className="text-center">
                <p className="text-sm text-zinc-600 mb-2">الموقع الحالي:</p>
                <p className="text-3xl font-bold text-zinc-900 mb-3">
                  {locationInfo.currentLocation}
                </p>
                
                {locationInfo.isOutside && (
                  <div className="flex items-center justify-center gap-2 text-orange-700">
                    <AlertTriangle className="w-5 h-5" />
                    <p className="text-sm font-semibold">خارج الفصل</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-3 mb-6"
            >
              {/* Teacher */}
              <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                <User className="w-5 h-5 text-zinc-400" />
                <div className="flex-1 text-right">
                  <p className="text-xs text-zinc-500">المعلم المسؤول:</p>
                  <p className="text-sm font-semibold text-zinc-900">
                    {locationInfo.teacherName}
                  </p>
                </div>
              </div>

              {/* Duration */}
              <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                <Clock className="w-5 h-5 text-zinc-400" />
                <div className="flex-1 text-right">
                  <p className="text-xs text-zinc-500">منذ:</p>
                  <p className="text-sm font-semibold text-zinc-900">
                    {locationInfo.sinceWhen}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Notify Teacher Button */}
            {onNotifyTeacher && (
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  onNotifyTeacher();
                  onClose();
                }}
                className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white rounded-xl font-semibold shadow-lg shadow-purple-500/30 transition-all"
              >
                إشعار المعلم
              </motion.button>
            )}
          </>
        )}

        {/* Response Time */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-4 text-center"
        >
          <p className="text-xs text-zinc-400">
            Response: {(locationInfo.responseTimeMs / 1000).toFixed(1)}s
          </p>
        </motion.div>
      </div>
    </SheetContainer>
  );
}
