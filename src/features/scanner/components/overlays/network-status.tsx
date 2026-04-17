'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, Wifi, RefreshCw } from 'lucide-react';

interface NetworkStatusProps {
  pendingCount?: number;
}

type NetworkState = 'online' | 'offline' | 'reconnecting';

/**
 * Network Status Banner
 * 
 * Shows network status at top of screen:
 * - ONLINE: No banner (normal operation)
 * - OFFLINE: Gold banner with pending count
 * - RECONNECTING: Brief green flash when reconnected
 */
export function NetworkStatus({ pendingCount = 0 }: NetworkStatusProps) {
  const [networkState, setNetworkState] = useState<NetworkState>('online');
  const [showReconnect, setShowReconnect] = useState(false);

  useEffect(() => {
    // Initial state
    setNetworkState(navigator.onLine ? 'online' : 'offline');

    // Listen for online/offline events
    const handleOnline = () => {
      setNetworkState('reconnecting');
      setShowReconnect(true);

      // Show reconnect message briefly
      setTimeout(() => {
        setNetworkState('online');
        setTimeout(() => setShowReconnect(false), 2000);
      }, 500);
    };

    const handleOffline = () => {
      setNetworkState('offline');
      setShowReconnect(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <AnimatePresence mode="wait">
        {networkState === 'offline' && (
          <OfflineBanner key="offline" pendingCount={pendingCount} />
        )}
        {showReconnect && networkState === 'reconnecting' && (
          <ReconnectBanner key="reconnect" />
        )}
      </AnimatePresence>
    </div>
  );
}

function OfflineBanner({ pendingCount }: { pendingCount: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="pointer-events-auto flex items-center gap-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 text-white shadow-lg"
    >
      <WifiOff className="h-5 w-5" />
      
      <div className="flex flex-col" dir="rtl">
        <span className="text-sm font-semibold">
          وضع عدم الاتصال — يُحفظ محلياً
        </span>
        {pendingCount > 0 && (
          <span className="text-xs opacity-90">
            {pendingCount.toLocaleString('ar-SA')} في الانتظار
          </span>
        )}
      </div>

      {pendingCount > 0 && (
        <div className="flex items-center gap-1">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span className="text-xs font-medium">
            {pendingCount.toLocaleString('ar-SA')}
          </span>
        </div>
      )}
    </motion.div>
  );
}

function ReconnectBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      className="pointer-events-auto flex items-center gap-3 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-3 text-white shadow-lg"
    >
      <Wifi className="h-5 w-5" />
      
      <div className="flex items-center gap-2" dir="rtl">
        <span className="text-sm font-semibold">متصل</span>
        <span className="text-sm">— جارٍ المزامنة</span>
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
    </motion.div>
  );
}

/**
 * Hook to detect online/offline status
 */
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
