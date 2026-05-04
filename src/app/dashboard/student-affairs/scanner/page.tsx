import { Metadata } from 'next';
import { StudentAffairsScannerClient } from './student-affairs-scanner-client';

export const metadata: Metadata = {
  title: 'Student Affairs Scanner | DABT',
  description: 'Full-featured scanner for student affairs staff',
};

export default function StudentAffairsScannerPage() {
  return <StudentAffairsScannerClient />;
}
