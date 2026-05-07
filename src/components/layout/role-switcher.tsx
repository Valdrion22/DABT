'use client';

import { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RoleSwitcherProps {
  /** Current active role */
  activeRole: string;
  /** All available roles for this user */
  availableRoles: string[];
  /** Callback when role is switched */
  onRoleSwitch: (newRole: string) => Promise<boolean>;
  /** Additional CSS classes */
  className?: string;
}

// Role display names (Arabic + English)
const ROLE_LABELS: Record<string, { ar: string; en: string }> = {
  teacher: { ar: 'معلم', en: 'Teacher' },
  principal: { ar: 'مدير', en: 'Principal' },
  student_affairs: { ar: 'شؤون طلاب', en: 'Student Affairs' },
  absence_officer: { ar: 'ضابط غياب', en: 'Absence Officer' },
  admin: { ar: 'مسؤول', en: 'Admin' },
};

/**
 * Role Switcher Component
 * 
 * Allows users with multiple roles to switch between them.
 * Shows current active role and dropdown with available roles.
 * 
 * @example
 * ```tsx
 * <RoleSwitcher 
 *   activeRole="teacher"
 *   availableRoles={['teacher', 'student_affairs']}
 *   onRoleSwitch={async (role) => { ... }}
 * />
 * ```
 */
export function RoleSwitcher({ 
  activeRole, 
  availableRoles, 
  onRoleSwitch,
  className 
}: RoleSwitcherProps) {
  const [switching, setSwitching] = useState(false);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [open]);

  const handleRoleSwitch = async (newRole: string) => {
    if (newRole === activeRole || switching) return;

    setSwitching(true);
    try {
      const success = await onRoleSwitch(newRole);
      if (success) {
        setOpen(false);
        // Reload page to refresh all data with new role
        window.location.reload();
      }
    } finally {
      setSwitching(false);
    }
  };

  const activeRoleLabel = ROLE_LABELS[activeRole] || { ar: activeRole, en: activeRole };

  // Only show if user has multiple roles
  if (!availableRoles || availableRoles.length <= 1) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'w-full flex items-center gap-2 px-3 py-2 rounded-lg',
          'bg-gradient-to-br from-blue-50 to-white',
          'border border-blue-200/60 hover:border-blue-300',
          'hover:shadow-md hover:shadow-blue-100/50 transition-all',
          'focus:outline-none focus:ring-2 focus:ring-blue-500/50',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          className
        )}
        disabled={switching}
        aria-label="Switch role"
        aria-expanded={open}
      >
        {switching ? (
          <Loader2 className="w-4 h-4 animate-spin text-blue-600 mx-auto" />
        ) : (
          <>
            <div className="flex flex-col items-start min-w-0 flex-1">
              <span className="text-xs text-zinc-500">الدور الحالي</span>
              <span className="text-sm font-semibold text-zinc-900 truncate">
                {activeRoleLabel.ar}
              </span>
            </div>
            <ChevronDown 
              className={cn(
                'w-4 h-4 text-zinc-400 shrink-0 transition-transform',
                open && 'rotate-180'
              )} 
            />
          </>
        )}
      </button>

      {/* Dropdown Menu */}
      {open && !switching && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-zinc-200 overflow-hidden z-50">
          <div className="px-3 py-2 text-xs font-semibold text-zinc-500 border-b border-zinc-100">
            تبديل الدور
          </div>
          <div className="py-1">
            {availableRoles.map((role) => {
              const label = ROLE_LABELS[role] || { ar: role, en: role };
              const isActive = role === activeRole;

              return (
                <button
                  key={role}
                  onClick={() => handleRoleSwitch(role)}
                  disabled={isActive}
                  className={cn(
                    'w-full flex items-center justify-between gap-2 px-3 py-2',
                    'hover:bg-zinc-50 transition-colors text-start',
                    'disabled:cursor-not-allowed',
                    isActive && 'bg-blue-50'
                  )}
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-sm text-zinc-900">{label.ar}</span>
                    <span className="text-xs text-zinc-500">{label.en}</span>
                  </div>
                  {isActive && (
                    <Check className="w-4 h-4 text-blue-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
