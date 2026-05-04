'use client';

import React from 'react';
import { UniversalQrScanner } from '@/features/scanner/UniversalQrScanner';
import { UserCheck, Shield } from 'lucide-react';

export default function StudentCheckPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <UserCheck className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Student Status Check</h1>
            <p className="text-gray-600">Verify if student has permission to be outside class</p>
          </div>
        </div>

        {/* Info Card */}
        <div className="rounded-3xl bg-gradient-to-br from-white/90 via-white/80 to-white/70 backdrop-blur-xl border-2 border-white/20 shadow-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-2">How to use</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Scan any student card you encounter in hallways</li>
                <li>• System will show if student has active permission</li>
                <li>• View destination and expected return time</li>
                <li>• Take appropriate action based on status</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Scanner */}
        <UniversalQrScanner 
          scanContext="student_status" 
          title="Check Permission"
          description="Scan student identity or health card to verify status"
        />
      </div>
    </div>
  );
}
