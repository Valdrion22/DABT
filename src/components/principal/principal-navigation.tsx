'use client';

import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Sparkles,
  Bell,
  Search,
  Settings,
  ChevronRight,
} from 'lucide-react';
import { usePrincipalDashboardStore } from '@/lib/store/principal-dashboard-store';
import type { NavigationSection } from '@/lib/types/principal-dashboard';

const navigationItems: Array<{
  id: NavigationSection;
  label: string;
  icon: typeof LayoutDashboard;
  color: string;
  description: string;
}> = [
  {
    id: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
    color: '#8B5CF6',
    description: 'Your daily dashboard',
  },
  {
    id: 'insights',
    label: 'Insights',
    icon: Sparkles,
    color: '#3B82F6',
    description: 'AI-powered recommendations',
  },
  {
    id: 'alerts',
    label: 'Alerts',
    icon: Bell,
    color: '#EF4444',
    description: 'Critical notifications',
  },
  {
    id: 'explore',
    label: 'Explore',
    icon: Search,
    color: '#10B981',
    description: 'Deep dive into data',
  },
  {
    id: 'control',
    label: 'Control Center',
    icon: Settings,
    color: '#F59E0B',
    description: 'Manage settings',
  },
];

export function PrincipalNavigation() {
  const { currentSection, setSection } = usePrincipalDashboardStore();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200">
      <div className="max-w-[1800px] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">D</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Dabt</h1>
              <p className="text-xs text-slate-500">Principal Dashboard</p>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="flex items-center gap-2">
            {navigationItems.map((item) => {
              const isActive = currentSection === item.id;
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => setSection(item.id)}
                  className="relative px-4 py-2 rounded-xl transition-all duration-200 group"
                  style={{
                    backgroundColor: isActive ? `${item.color}15` : 'transparent',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Icon
                      className="w-5 h-5 transition-colors duration-200"
                      style={{ color: isActive ? item.color : '#71717A' }}
                      strokeWidth={2}
                    />
                    <span
                      className="text-sm font-semibold transition-colors duration-200"
                      style={{ color: isActive ? item.color : '#71717A' }}
                    >
                      {item.label}
                    </span>
                  </div>

                  {/* Active indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeSection"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}

                  {/* Tooltip */}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                    {item.description}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-0 h-0 border-4 border-transparent border-b-slate-900" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-3">
            <button className="relative w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors duration-200">
              <Bell className="w-5 h-5 text-slate-600" strokeWidth={2} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
            </button>

            <button className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors duration-200">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                <span className="text-white text-sm font-bold">د</span>
              </div>
              <span className="text-sm font-semibold text-slate-900" lang="ar" dir="rtl">
                د. فهد
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400 rotate-90" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
