'use client';

import React from 'react';
import { UniversalQrScanner } from '@/features/scanner/UniversalQrScanner';
import { Heart, Info } from 'lucide-react';

export default function HealthCheckPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Heart className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Health Privileges Check</h1>
            <p className="text-gray-600">Verify student health card and operational privileges</p>
          </div>
        </div>

        {/* Info Card */}
        <div className="rounded-3xl bg-gradient-to-br from-white/90 via-white/80 to-white/70 backdrop-blur-xl border-2 border-white/20 shadow-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <Info className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-2">Teacher View</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• View operational privileges only</li>
                <li>• Check bathroom access permissions</li>
                <li>• Verify early entry allowances</li>
                <li>• Private medical details are protected</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Scanner */}
        <UniversalQrScanner 
          scanContext="health_card" 
          title="Check Health Card"
          description="Scan student card to view operational health privileges"
        />
      </div>
    </div>
  );
}
