'use client';

import React, { useRef, useEffect } from 'react';
import { X, Bell, CheckCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePopoverPosition } from './use-popover-position';

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

interface NotificationsPanelProps {
  open: boolean;
  onClose: () => void;
  notifications: Notification[];
  onMarkAllRead?: () => void;
  anchorRef?: React.RefObject<HTMLButtonElement | null>;
}

export function NotificationsPanel({ open, onClose, notifications, onMarkAllRead, anchorRef }: NotificationsPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  
  const position = usePopoverPosition({
    open,
    anchorRef: anchorRef || { current: null },
    panelRef,
    gap: 8,
    safeViewport: 16,
    preferredPlacement: 'bottom',
  });

  useEffect(() => {
    if (!open) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, onClose]);

  const isRTL = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';

  return (
    <AnimatePresence>
      {open && (
        <>
          <div
            className="fixed inset-0"
            style={{ zIndex: 'var(--z-dropdown)' }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{
              duration: 0.18,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed w-96 max-w-[calc(100vw-2*var(--safe-viewport))] bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden"
            style={{
              zIndex: 'calc(var(--z-dropdown) + 1)',
              top: position ? `${position.top}px` : 0,
              ...(isRTL
                ? { left: position ? `${position.left}px` : 0 }
                : { right: position ? `${position.right}px` : 0 }),
              transformOrigin: position?.placement.includes('bottom') ? 'top' : 'bottom',
            }}
            role="dialog"
            aria-label="Notifications"
            aria-modal="false"
          >
            <div className="p-4 border-b border-zinc-100 flex items-center justify-between bg-gradient-to-r from-purple-50 to-white">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
                  <Bell className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-zinc-900">Notifications</h3>
                {notifications.filter(n => !n.read).length > 0 && (
                  <span
                    className="px-2 py-0.5 text-xs font-bold bg-purple-100 text-purple-600 rounded-full"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-100 transition-colors"
                aria-label="Close notifications"
              >
                <X className="w-4 h-4 text-zinc-600" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-zinc-100 flex items-center justify-center mx-auto mb-4">
                    <Bell className="w-8 h-8 text-zinc-400" />
                  </div>
                  <p className="text-sm font-medium text-zinc-900 mb-1">No notifications</p>
                  <p className="text-xs text-zinc-500">You're all caught up!</p>
                </div>
              ) : (
                <>
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`group relative p-4 border-b border-zinc-100 hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-transparent transition-all cursor-pointer ${
                        !notification.read ? 'bg-gradient-to-r from-purple-50/30 to-transparent' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-2.5 h-2.5 rounded-full mt-2 flex-shrink-0 transition-all ${
                          !notification.read ? 'bg-purple-600 shadow-lg shadow-purple-500/50 animate-pulse' : 'bg-zinc-300'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-zinc-900 mb-1 group-hover:text-purple-600 transition-colors">
                            {notification.title}
                          </p>
                          <p className="text-sm text-zinc-600 leading-relaxed">{notification.message}</p>
                          <p className="text-xs text-zinc-400 mt-2 flex items-center gap-1">
                            <span className="inline-block w-1 h-1 rounded-full bg-zinc-300" />
                            {notification.time}
                          </p>
                        </div>
                      </div>
                      {/* Hover indicator */}
                      <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-purple-600 to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  ))}
                </>
              )}
            </div>

            {notifications.length > 0 && (
              <div className="p-3 border-t border-zinc-100 bg-zinc-50">
                <button
                  onClick={onMarkAllRead}
                  className="w-full h-9 flex items-center justify-center gap-2 text-sm font-semibold text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                >
                  <CheckCheck className="w-4 h-4" />
                  Mark all as read
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
