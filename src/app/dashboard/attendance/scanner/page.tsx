import { Metadata } from 'next';
import { Suspense } from 'react';
import { ScannerClient } from '@/app/dashboard/scanner/scanner-client';

export const metadata: Metadata = {
  title: 'Attendance Scanner | مسح الحضور',
  description: 'Scan student QR codes for attendance | مسح رموز QR للطلاب للحضور',
};

export default function AttendanceScannerPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-black" />}>
      <ScannerClient />
    </Suspense>
  );
}
