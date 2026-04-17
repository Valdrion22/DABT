'use client';

/**
 * Camera Simulator Component
 * Production-ready camera simulation for testing without actual camera access
 */

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Point } from '@/lib/scanner/types';
import { apiService, type Student } from '@/lib/services/api.service';
import { generateStudentQrData } from '@/lib/qr/student-qr';

interface CameraSimulatorProps {
  onQRDetected: (data: string, corners: Point[]) => void;
  mode: 'single' | 'multi';
}

export default function CameraSimulator({
  onQRDetected,
  mode
}: CameraSimulatorProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedStudents, setScannedStudents] = useState<Set<number>>(new Set());
  const [students, setStudents] = useState<Student[]>([]);

  // Load students once (demo: grade 10 section 7)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // TODO: Replace with actual school UUID
        const roster = await apiService.getStudentsByClass('00000000-0000-0000-0000-000000000001', 10, '7');
        if (!cancelled) setStudents(roster);
      } catch (e) {
        console.error('Failed to load students for camera simulator', e);
        if (!cancelled) setStudents([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleScanNext = () => {
    if (isScanning) return;

    setIsScanning(true);

    // Get unscanned students
    const unscannedStudents = students.filter(
      s => !scannedStudents.has(s.person_id)
    );

    // If all scanned, reset
    if (unscannedStudents.length === 0) {
      setScannedStudents(new Set());
      setIsScanning(false);
      return;
    }

    // Pick random student from unscanned
    const randomIndex = Math.floor(Math.random() * unscannedStudents.length);
    const student = unscannedStudents[randomIndex];

    // Simulate QR corners
    const corners: Point[] = [
      { x: 40, y: 40 },
      { x: 60, y: 40 },
      { x: 60, y: 60 },
      { x: 40, y: 60 }
    ];

    // Use real QR data format
    const qrData = generateStudentQrData({
      person_id: student.person_id,
      id: student.id,
      school_id: student.school_id,
      card_type: student.card_type,
    });

    // Trigger detection after short delay
    setTimeout(() => {
      onQRDetected(qrData, corners);
      setScannedStudents(prev => new Set([...prev, student.person_id]));
      setIsScanning(false);
    }, 800);
  };

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 flex items-center justify-center">
      {/* Animated QR code */}
      <motion.div
        className="relative"
        animate={isScanning ? { scale: [1, 1.05, 1] } : {}}
        transition={{ duration: 0.5 }}
      >
        <div className="w-64 h-64 bg-white rounded-2xl p-8 shadow-2xl">
          {/* QR code pattern */}
          <div className="w-full h-full bg-zinc-900 rounded-lg grid grid-cols-8 grid-rows-8 gap-1 p-2">
            {Array.from({ length: 64 }).map((_, i) => (
              <div
                key={i}
                className={`rounded-sm transition-colors duration-300 ${
                  Math.random() > 0.5 ? 'bg-white' : 'bg-zinc-900'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Scanning animation */}
        {isScanning && (
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute -top-2 -left-2 w-8 h-8 border-t-4 border-l-4 border-green-400 rounded-tl-2xl" />
            <div className="absolute -top-2 -right-2 w-8 h-8 border-t-4 border-r-4 border-green-400 rounded-tr-2xl" />
            <div className="absolute -bottom-2 -left-2 w-8 h-8 border-b-4 border-l-4 border-green-400 rounded-bl-2xl" />
            <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-4 border-r-4 border-green-400 rounded-br-2xl" />
          </motion.div>
        )}

        {/* Tap to scan overlay */}
        {!isScanning && students.length > 0 && scannedStudents.size < students.length && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-2xl cursor-pointer"
            whileHover={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
            whileTap={{ scale: 0.95 }}
            onClick={handleScanNext}
          >
            <div className="text-center text-white">
              <svg
                className="w-12 h-12 mx-auto mb-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                />
              </svg>
              <p className="text-sm font-medium">Tap to scan random student</p>
              <p className="text-xs text-zinc-400 mt-1">
                {scannedStudents.size} / {students.length} scanned
              </p>
            </div>
          </motion.div>
        )}

        {/* All scanned message */}
        {students.length > 0 && scannedStudents.size >= students.length && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-green-500/20 rounded-2xl cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={handleScanNext}
            whileHover={{ backgroundColor: 'rgba(34, 197, 94, 0.3)' }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="text-center text-white">
              <svg
                className="w-12 h-12 mx-auto mb-2 text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <p className="text-sm font-medium">All students scanned</p>
              <p className="text-xs text-zinc-400 mt-1">Tap to reset</p>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Subtle hint text */}
      <div className="absolute bottom-8 left-0 right-0 text-center">
        <p className="text-zinc-500 text-sm">
          {mode === 'single' ? 'Single scan mode' : 'Multi scan mode'}
        </p>
      </div>
    </div>
  );
}
