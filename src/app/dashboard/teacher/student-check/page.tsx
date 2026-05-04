import { Metadata } from 'next';
import { StudentCheckClient } from './student-check-client';

export const metadata: Metadata = {
  title: 'Student Status Checker | DABT',
  description: 'Check if students should be where they are',
};

export default function StudentCheckPage() {
  return <StudentCheckClient />;
}
