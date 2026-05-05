/**
 * Student Affairs - Guardian Consent Forms Management
 * Professional interface for creating and managing consent forms
 */

import { Metadata } from 'next';
import ConsentFormsClient from './consent-forms-client';

export const metadata: Metadata = {
  title: 'Guardian Consent Forms | Student Affairs',
  description: 'Create and manage guardian consent forms with UK legal standards',
};

export default function ConsentFormsPage() {
  return <ConsentFormsClient />;
}
