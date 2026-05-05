/**
 * Public Guardian Consent Submission Page
 * Accessible via QR code or direct link
 * No authentication required
 */

import { Metadata } from 'next';
import { ConsentSubmissionClient } from '.';

export const metadata: Metadata = {
  title: 'Guardian Consent Form | DABT',
  description: 'Submit guardian consent for student data processing',
};

interface PageProps {
  params: {
    id: string;
  };
}

export default function ConsentSubmissionPage({ params }: PageProps) {
  return <ConsentSubmissionClient formId={params.id} />;
}
