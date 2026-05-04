import { Metadata } from 'next';
import { AttendanceScannerClient } from './attendance-scanner-client';

export const metadata: Metadata = {
  title: 'Attendance Scanner | DABT',
  description: 'Scan student QR codes to record attendance',
};

export default function AttendanceScannerPage() {
  return <AttendanceScannerClient />;
}
