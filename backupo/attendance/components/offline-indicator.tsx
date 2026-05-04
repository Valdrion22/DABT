'use client';

import { WifiOff, Cloud, CloudOff } from 'lucide-react';
import { useAttendanceSession } from '../hooks/use-attendance-session';

export function OfflineIndicator() {
  const { isOnline, pendingCount, isSyncing } = useAttendanceSession();

  if (isOnline && pendingCount === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOnline ? (
        <div className="bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
          <WifiOff className="w-5 h-5" />
          <span className="text-sm font-medium">وضع عدم الاتصال</span>
        </div>
      ) : isSyncing ? (
        <div className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
          <Cloud className="w-5 h-5 animate-pulse" />
          <span className="text-sm font-medium">جاري المزامنة...</span>
        </div>
      ) : pendingCount > 0 ? (
        <div className="bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
          <CloudOff className="w-5 h-5" />
          <span className="text-sm font-medium">
            {pendingCount} جلسة في الانتظار
          </span>
        </div>
      ) : null}
    </div>
  );
}
