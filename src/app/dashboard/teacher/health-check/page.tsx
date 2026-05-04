'use client';

import React from 'react';
import { UniversalQrScanner } from '@/features/scanner/UniversalQrScanner';

export default function HealthCheckPage() {
  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Health Privileges Check</h1>
      <p className="text-gray-600 dark:text-gray-400">
        Scan a student card or health card to verify operational health privileges.
      </p>

      <UniversalQrScanner 
        scanContext="health_card" 
        title="Check Health Card"
        description="Scan student card to view privileges"
      />
    </div>
  );
}
