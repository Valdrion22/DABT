/**
 * Sidebar Usage Card Component
 * Displays usage statistics with progress bar and upgrade CTA
 */

import { ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import { DabtLogoIcon } from './dabt-logo-icon';

interface UsageData {
  /** Current usage value */
  current: number;
  /** Maximum allowed usage */
  limit: number;
  /** Usage period description */
  period: string;
}

interface SidebarUsageCardProps {
  /** Usage statistics data */
  data: UsageData;
  /** Handler for "Learn more" button */
  onLearnMore?: () => void;
  /** Handler for "Upgrade plan" button */
  onUpgrade?: () => void;
}

/**
 * Usage statistics card with gradient background and progress indicator
 * Includes CTA buttons for learning more and upgrading
 */
export function SidebarUsageCard({ 
  data, 
  onLearnMore, 
  onUpgrade 
}: SidebarUsageCardProps) {
  // Calculate usage percentage (memoized for performance)
  const usagePercentage = useMemo(
    () => Math.min((data.current / data.limit) * 100, 100),
    [data.current, data.limit]
  );

  return (
    <div className="px-4 pb-4">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 via-purple-600 to-purple-700 p-6 text-white shadow-xl">
        {/* Decorative background elements */}
        <div className="absolute inset-0 opacity-10" aria-hidden="true">
          <div className="absolute top-0 end-0 w-32 h-32 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 start-0 w-24 h-24 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>

        <div className="relative">
          {/* Logo icon */}
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4">
            <DabtLogoIcon className="w-7 h-7" aria-hidden="true" />
          </div>
          
          {/* Usage title and stats */}
          <h4 className="text-base font-bold mb-1">View + Event Limit</h4>
          <p className="text-xs text-purple-100 mb-3 font-medium">
            {data.current.toLocaleString()}/{data.limit.toLocaleString()} {data.period}
          </p>
          
          {/* Progress bar */}
          <div 
            className="relative h-2 bg-white/20 rounded-full overflow-hidden mb-4"
            role="progressbar"
            aria-valuenow={usagePercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Usage: ${usagePercentage.toFixed(1)}%`}
          >
            <div 
              className="absolute inset-y-0 start-0 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full transition-all duration-500"
              style={{ width: `${usagePercentage}%` }}
            />
          </div>

          {/* CTA buttons */}
          <button 
            onClick={onLearnMore}
            className="w-full py-2.5 px-4 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl text-sm font-semibold transition-all mb-2 border border-white/20 focus:outline-none focus:ring-2 focus:ring-white/50"
          >
            Learn more
          </button>
          
          <button 
            onClick={onUpgrade}
            className="w-full py-3 px-4 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-lg group focus:outline-none focus:ring-2 focus:ring-white/50"
          >
            <span>Upgrade plan</span>
            <ChevronRight 
              className="w-4 h-4 group-hover:translate-x-1 transition-transform" 
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
