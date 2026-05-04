import { Metadata } from 'next';
import { HealthCheckClient } from './health-check-client';

export const metadata: Metadata = {
  title: 'Health Card Scanner | DABT',
  description: 'Check student health privileges',
};

export default function HealthCheckPage() {
  return <HealthCheckClient />;
}
