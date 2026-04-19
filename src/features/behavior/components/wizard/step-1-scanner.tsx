'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { QrCode, List, CheckCircle2 } from 'lucide-react';

interface Step1ScannerProps {
  selectedStudentId: number | null;
  onSelectStudent: (studentId: number) => void;
  onContinue: () => void;
  onSwitchToList: () => void;
}

export function Step1Scanner({
  selectedStudentId,
  onSelectStudent,
  onContinue,
  onSwitchToList
}: Step1ScannerProps) {
  const [scannedCode, setScannedCode] = useState('');
  const [isScanning, setIsScanning] = useState(true);

  useEffect(() => {
    // Simulate scanner ready
    const timer = setTimeout(() => setIsScanning(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleScan = (code: string) => {
    setScannedCode(code);
    // Parse student ID from scanned code
    const studentId = parseInt(code);
    if (!isNaN(studentId)) {
      onSelectStudent(studentId);
      setTimeout(onContinue, 500);
    }
  };

  return (
    <div className="space-y-6 flex-1 flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center flex-shrink-0"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 mb-4 shadow-lg"
        >
          <QrCode className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">Scan Student Card</h2>
        <p className="text-lg text-gray-600">Hold the card up to the scanner</p>
      </motion.div>

      {/* Scanner Area */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="flex-1 flex items-center justify-center"
      >
        <div className="relative w-full max-w-sm aspect-square">
          {/* Scanner Frame */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-4 border-purple-500 border-dashed" />
          
          {/* Scanning Animation */}
          {isScanning && (
            <motion.div
              className="absolute inset-0 rounded-3xl bg-gradient-to-b from-purple-500/20 to-transparent"
              animate={{ y: ['0%', '100%', '0%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            />
          )}

          {/* Scanner Icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            {selectedStudentId ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring' }}
              >
                <CheckCircle2 className="w-24 h-24 text-emerald-500" />
              </motion.div>
            ) : (
              <QrCode className="w-24 h-24 text-purple-500/50" />
            )}
          </div>

          {/* Corner Markers */}
          {[
            'top-4 left-4',
            'top-4 right-4',
            'bottom-4 left-4',
            'bottom-4 right-4'
          ].map((position, i) => (
            <div
              key={i}
              className={`absolute ${position} w-8 h-8 border-4 border-purple-500 ${
                i === 0 ? 'border-r-0 border-b-0' :
                i === 1 ? 'border-l-0 border-b-0' :
                i === 2 ? 'border-r-0 border-t-0' :
                'border-l-0 border-t-0'
              }`}
            />
          ))}
        </div>
      </motion.div>

      {/* Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-center"
      >
        {selectedStudentId ? (
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-50 text-emerald-700 font-bold">
            <CheckCircle2 className="w-5 h-5" />
            <span>Student Scanned!</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-purple-50 text-purple-700 font-bold">
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            <span>Ready to Scan</span>
          </div>
        )}
      </motion.div>

      {/* Manual Input (for testing) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-3"
      >
        <input
          type="text"
          value={scannedCode}
          onChange={(e) => setScannedCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && scannedCode) {
              handleScan(scannedCode);
            }
          }}
          placeholder="Or enter student ID manually..."
          className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:outline-none transition-all text-center"
        />
        
        <button
          onClick={onSwitchToList}
          className="w-full py-3 rounded-2xl bg-white border-2 border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
        >
          <List className="w-5 h-5" />
          Switch to List View
        </button>
      </motion.div>
    </div>
  );
}
