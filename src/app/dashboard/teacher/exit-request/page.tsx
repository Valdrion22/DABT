import { Metadata } from 'next';
import { ExitRequestClient } from './exit-request-client';

export const metadata: Metadata = {
  title: 'Exit Request Scanner | DABT',
  description: 'Create and manage student exit requests',
};

export default function ExitRequestPage() {
  return <ExitRequestClient />;
}
