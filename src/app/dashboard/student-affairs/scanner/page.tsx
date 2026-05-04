'use client';

import React from 'react';
import { UniversalQrScanner } from '@/features/scanner/UniversalQrScanner';

export default function StudentAffairsScannerPage() {
  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Full Verification Scanner</h1>
      <p className="text-gray-600 dark:text-gray-400">
        Scan any DABT card to verify identity, check movement passes, and view full health privileges.
      </p>

      <UniversalQrScanner 
        scanContext="student_status" 
        title="Universal Scanner"
        description="Scan any student card or health card"
      />
    </div>
  );
}
