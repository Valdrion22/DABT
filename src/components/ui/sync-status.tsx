'use client';

/**
 * Sync Status Indicator
 * Shows offline sync queue status
 */

import { useEffect, useState } from 'react';
import { CheckCircle, Loader2, WifiOff, AlertCircle } from 'lucide-react';

type SyncStatus = 'synced' | 'syncing' | 'offline' | 'error';

interface PendingItem {
  synced?: boolean;
  failed?: boolean;
}

export function SyncStatus() {
  const [status, setStatus] = useState<SyncStatus>('synced');
  const [pendingCount, setPendingCount] = useState(0);
  const [failedCount, setFailedCount] = useState(0);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        // TODO: Implement session persistence
        const pending: PendingItem[] = [];

        const notSynced = pending.filter((p) => !p.synced);
        const failed = pending.filter((p) => p.failed);

        setPendingCount(notSynced.length);
        setFailedCount(failed.length);

        if (!navigator.onLine) {
          setStatus('offline');
        } else if (failed.length > 0) {
          setStatus('error');
        } else if (notSynced.length > 0) {
          setStatus('syncing');
        } else {
          setStatus('synced');
        }
      } catch (error) {

        console.error('Failed to check sync status:', error);
      }
    };

    checkStatus();
    // Reduced from 5s to 60s to save API requests
    const interval = setInterval(checkStatus, 60000);

    // Listen for online/offline events
    const handleOnline = () => checkStatus();
    const handleOffline = () => setStatus('offline');

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(interval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getStatusConfig = () => {
    switch (status) {
      case 'synced':
        return {
          icon: CheckCircle,
          color: 'text-green-500',
          bg: 'bg-green-50',
          text: 'All synced',
          textAr: 'تم المزامنة',
        };
      case 'syncing':
        return {
          icon: Loader2,
          color: 'text-blue-500',
          bg: 'bg-blue-50',
          text: `${pendingCount} pending`,
          textAr: `${pendingCount} قيد الانتظار`,
          animate: true,
        };
      case 'offline':
        return {
          icon: WifiOff,
          color: 'text-orange-500',
          bg: 'bg-orange-50',
          text: 'Offline',
          textAr: 'غير متصل',
        };
      case 'error':
        return {
          icon: AlertCircle,
          color: 'text-red-500',
          bg: 'bg-red-50',
          text: `${failedCount} failed`,
          textAr: `${failedCount} فشل`,
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${config.bg}`}
      role="status"
      aria-live="polite"
    >
      <Icon
        className={`w-4 h-4 ${config.color} ${config.animate ? 'animate-spin' : ''}`}
      />
      <span className={`text-sm font-medium ${config.color}`}>
        {config.textAr}
      </span>
    </div>
  );
}
