'use client';

import React from 'react';
import { UniversalQrScanner } from '@/features/scanner/UniversalQrScanner';

export default function StudentCheckPage() {
  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Student Status Check</h1>
      <p className="text-gray-600 dark:text-gray-400">
        Scan a student card to check if they have permission to be outside the classroom.
      </p>

      <UniversalQrScanner 
        scanContext="student_status" 
        title="Check Permission"
        description="Scan student identity or health card"
      />
    </div>
  );
}
