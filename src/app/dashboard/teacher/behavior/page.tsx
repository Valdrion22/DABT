import { Metadata } from 'next';
import { BehaviorScannerClient } from './behavior-scanner-client';

export const metadata: Metadata = {
  title: 'Behavior Scanner | DABT',
  description: 'Record student behavior incidents',
};

export default function BehaviorScannerPage() {
  return <BehaviorScannerClient />;
}
