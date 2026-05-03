/**
 * Hallway QR Scanner Modal
 * 
 * Teachers can scan any student QR code in hallway
 * Shows live student status and available actions
 */

'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, QrCode, AlertTriangle, CheckCircle, Clock, MapPin, User, ArrowRight } from 'lucide-react';
import { useProductionQRScanner } from '@/lib/scanner/use-production-scanner';
import type { StudentLiveStatus } from '@/app/api/scanner/student-status/route';

interface HallwayScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  schoolId: string;
}

export function HallwayScannerModal({ isOpen, onClose, schoolId }: HallwayScannerModalProps) {
  const [studentStatus, setStudentStatus] = useState<StudentLiveStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Handle QR scan
  const handleScan = useCallback(async (qrData: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/scanner/student-status?qrToken=${encodeURIComponent(qrData)}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch student status');
      }
      
      const data: StudentLiveStatus = await response.json();
      setStudentStatus(data);
      
      // Haptic feedback
      if ('vibrate' in navigator) {
        navigator.vibrate(50);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Student status fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const { cameraReady, cameraError } = useProductionQRScanner(
    videoRef,
    isOpen,
    handleScan,
    'single'
  );
  
  // Handle action buttons
  const handleReturnToClass = async () => {
    if (!studentStatus) return;
    
    // If student has active exit, mark as returned
    if (studentStatus.activeExit) {
      try {
        const response = await fetch('/api/scanner/exit-return', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            exitId: studentStatus.activeExit.id,
            verificationMethod: 'manual_button',
          }),
        });
        
        if (!response.ok) throw new Error('Failed to mark return');
        
        alert('Student marked as returned');
        setStudentStatus(null);
      } catch (err) {
        alert('Error marking return: ' + (err instanceof Error ? err.message : 'Unknown error'));
      }
    } else {
      // Just close - student should return to class
      alert('Please escort student back to class');
      setStudentStatus(null);
    }
  };
  
  const handleSendToStudentAffairs = async () => {
    if (!studentStatus) return;
    
    const reason = studentStatus.currentStatus === 'overdue_exit' 
      ? 'overdue_exit'
      : studentStatus.currentStatus === 'no_permission'
      ? 'no_permission'
      : 'other';
    
    try {
      const response = await fetch('/api/student-affairs/referral', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: studentStatus.student.id,
          reason,
          reasonDetails: studentStatus.warningMessage,
          priority: studentStatus.warningLevel === 'red' ? 'urgent' : 'medium',
        }),
      });
      
      if (!response.ok) throw new Error('Failed to create referral');
      
      const data = await response.json();
      alert(`Student referred to Student Affairs. Expected arrival: ${new Date(data.referral.expectedArrival).toLocaleTimeString()}`);
      setStudentStatus(null);
    } catch (err) {
      alert('Error creating referral: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };
  
  const handleCreateAlert = async () => {
    if (!studentStatus) return;
    
    // Create formal alert
    alert('Alert creation not yet implemented');
    setStudentStatus(null);
  };
  
  const handleReset = () => {
    setStudentStatus(null);
    setError(null);
  };
  
  if (!isOpen) return null;
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative w-full max-w-2xl bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative z-10 bg-zinc-900/95 backdrop-blur-xl border-b border-white/10 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center">
                  <QrCode className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Hallway Scanner</h2>
                  <p className="text-sm text-white/50">Scan student QR code</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
          
          {/* Content */}
          <div className="p-6">
            {!studentStatus ? (
              // Scanner view
              <div className="space-y-4">
                <div className="relative aspect-video bg-zinc-800 rounded-2xl overflow-hidden">
                  <video
                    ref={videoRef}
                    className="absolute inset-0 w-full h-full object-cover"
                    playsInline
                    muted
                    autoPlay
                  />
                  
                  {!cameraReady && !cameraError && (
                    <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                      <div className="text-center">
                        <div className="w-10 h-10 border-2 border-white/20 border-t-white/80 rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-sm text-white/50">Starting camera...</p>
                      </div>
                    </div>
                  )}
                  
                  {cameraError && (
                    <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                      <div className="text-center px-8">
                        <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-3" />
                        <p className="text-sm text-white/70">{cameraError}</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Scan frame */}
                  {cameraReady && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-64 h-64 relative">
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-white rounded-tl-lg" />
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-white rounded-tr-lg" />
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-white rounded-bl-lg" />
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-white rounded-br-lg" />
                      </div>
                    </div>
                  )}
                </div>
                
                {isLoading && (
                  <div className="text-center py-4">
                    <div className="w-8 h-8 border-2 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-sm text-white/50">Loading student status...</p>
                  </div>
                )}
                
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                    <p className="text-sm text-red-400">{error}</p>
                  </div>
                )}
              </div>
            ) : (
              // Student status view
              <div className="space-y-6">
                {/* Student info */}
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-white">{studentStatus.student.nameEn}</h3>
                    <p className="text-white/50">Grade {studentStatus.student.grade} - {studentStatus.student.section}</p>
                  </div>
                </div>
                
                {/* Status badge */}
                <div className={`rounded-2xl p-4 ${
                  studentStatus.warningLevel === 'red' ? 'bg-red-500/10 border border-red-500/20' :
                  studentStatus.warningLevel === 'orange' ? 'bg-orange-500/10 border border-orange-500/20' :
                  studentStatus.warningLevel === 'yellow' ? 'bg-yellow-500/10 border border-yellow-500/20' :
                  'bg-green-500/10 border border-green-500/20'
                }`}>
                  <div className="flex items-center gap-3">
                    {studentStatus.warningLevel === 'none' ? (
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    ) : (
                      <AlertTriangle className={`w-6 h-6 ${
                        studentStatus.warningLevel === 'red' ? 'text-red-400' :
                        studentStatus.warningLevel === 'orange' ? 'text-orange-400' :
                        'text-yellow-400'
                      }`} />
                    )}
                    <div className="flex-1">
                      <p className="font-semibold text-white capitalize">
                        {studentStatus.currentStatus.replace(/_/g, ' ')}
                      </p>
                      {studentStatus.warningMessage && (
                        <p className="text-sm text-white/70 mt-1">{studentStatus.warningMessage}</p>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Exit details */}
                {studentStatus.activeExit && (
                  <div className="bg-white/5 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center gap-2 text-white/70">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm font-medium">Active Exit</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-white/50">Destination:</span>
                        <span className="text-white font-medium">{studentStatus.activeExit.destination}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-white/50">Approved by:</span>
                        <span className="text-white font-medium">{studentStatus.activeExit.approvedByName}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-white/50">Expected return:</span>
                        <span className="text-white font-medium">
                          {new Date(studentStatus.activeExit.expectedReturn).toLocaleTimeString()}
                        </span>
                      </div>
                      {studentStatus.activeExit.isOverdue && (
                        <div className="flex justify-between text-sm">
                          <span className="text-red-400">Overdue by:</span>
                          <span className="text-red-400 font-bold">{studentStatus.activeExit.overdueMinutes} min</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {/* Health card */}
                {studentStatus.healthCard && (
                  <div className="bg-purple-500/10 border border-purple-500/20 rounded-2xl p-4">
                    <p className="text-sm text-purple-300 font-medium">
                      Health Card Active: {studentStatus.healthCard.conditionType}
                    </p>
                  </div>
                )}
                
                {/* Actions */}
                <div className="space-y-3">
                  {studentStatus.allowedActions.includes('return_to_class') && (
                    <button
                      onClick={handleReturnToClass}
                      className="w-full bg-green-500 hover:bg-green-600 text-white rounded-xl p-4 font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <ArrowRight className="w-5 h-5" />
                      Return Student to Class
                    </button>
                  )}
                  
                  {studentStatus.allowedActions.includes('send_to_student_affairs') && (
                    <button
                      onClick={handleSendToStudentAffairs}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-xl p-4 font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <User className="w-5 h-5" />
                      Send to Student Affairs
                    </button>
                  )}
                  
                  {studentStatus.allowedActions.includes('create_alert') && (
                    <button
                      onClick={handleCreateAlert}
                      className="w-full bg-red-500 hover:bg-red-600 text-white rounded-xl p-4 font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <AlertTriangle className="w-5 h-5" />
                      Create Formal Alert
                    </button>
                  )}
                  
                  <button
                    onClick={handleReset}
                    className="w-full bg-white/10 hover:bg-white/20 text-white rounded-xl p-4 font-semibold transition-colors"
                  >
                    Scan Another Student
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
