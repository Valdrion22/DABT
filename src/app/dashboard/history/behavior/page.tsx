import { Suspense } from 'react';
import { BehaviorDetailsClient } from './behavior-details-client';
import BehaviorHistoryLoading from './loading';

export const dynamic = 'force-dynamic';

export default function BehaviorHistoryPage() {
  return (
    <Suspense fallback={<BehaviorHistoryLoading />}>
      <BehaviorDetailsClient />
    </Suspense>
  );
}
