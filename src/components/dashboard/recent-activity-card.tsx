/**
 * Recent Activity Card Component
 * Timeline of recent actions and events
 */

import { memo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ActivityItem {
  action: string;
  class: string;
  time: string;
  icon: LucideIcon;
  color: string;
}

export interface RecentActivityCardProps {
  activities: ActivityItem[];
  className?: string;
}

export const RecentActivityCard = memo(function RecentActivityCard({
  activities,
  className,
}: RecentActivityCardProps) {
  return (
    <div className={cn('rounded-3xl bg-white border border-slate-200 p-6 shadow-lg', className)}>
      <h3 className="text-lg font-bold text-slate-900 mb-5">Recent Activity</h3>

      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className={cn('p-2 rounded-xl bg-slate-50', activity.color)}>
              <activity.icon className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-900">{activity.action}</p>
              <p className="text-xs text-slate-600 mt-0.5">{activity.class}</p>
              <p className="text-xs text-slate-400 mt-1">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
