/**
 * History Page Loading State
 * 
 * Apple-inspired table loading with smooth animations
 */

import { PageHeaderSkeleton, SearchBarSkeleton, TableSkeleton } from '@/components/loading/skeletons';

export default function HistoryLoading() {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <PageHeaderSkeleton />
      <SearchBarSkeleton />
      <TableSkeleton rows={10} columns={6} />
    </div>
  );
}

