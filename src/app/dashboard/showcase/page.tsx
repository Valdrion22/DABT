/**
 * Dashboard Components Showcase
 * Demonstrates the redesigned alert and metric cards
 */

'use client';

import {
  AlertTriangle,
  TrendingUp,
  Users,
  Clock,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  Target,
} from 'lucide-react';
import { AlertCard } from '@/components/dashboard/alert-card';
import { MetricCard } from '@/components/dashboard/metric-card';

export default function ShowcasePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-violet-50/30 p-8 relative overflow-hidden">
      {/* Premium background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(139,92,246,0.05),transparent_50%)]" aria-hidden="true" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(59,130,246,0.04),transparent_50%)]" aria-hidden="true" />
      
      <div className="mx-auto max-w-7xl space-y-16 relative z-10">
        
        {/* Premium Header with gradient text */}
        <div className="space-y-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-50 border border-violet-100 mb-4">
            <div className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
            <span className="text-xs font-semibold text-violet-700 uppercase tracking-wider">
              Million-Dollar Design System
            </span>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-slate-900 via-violet-900 to-slate-900 bg-clip-text text-transparent leading-tight">
            Premium Dashboard Components
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Elegant, sophisticated cards inspired by Linear, Stripe, and Framer with premium glass morphism and micro-interactions
          </p>
        </div>

        {/* Metric Cards Section */}
        <section className="space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold text-slate-900">
              Metric Cards
            </h2>
            <p className="text-base text-slate-600 max-w-2xl mx-auto">
              Premium KPI cards with enhanced glass morphism, animated accent glows, and sophisticated micro-interactions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              label="Attendance Rate"
              value="83.3%"
              change="+2.1% from yesterday"
              changeType="positive"
              icon={TrendingUp}
              theme="violet"
            />

            <MetricCard
              label="Students Marked"
              value="18"
              valueSuffix="/ 24"
              change="6 students pending"
              changeType="neutral"
              icon={Users}
              theme="blue"
            />

            <MetricCard
              label="Classes Today"
              value="8"
              change="2 completed"
              changeType="neutral"
              icon={Calendar}
              theme="emerald"
            />

            <MetricCard
              label="Needs Attention"
              value="6"
              change="Immediate review required"
              changeType="negative"
              icon={AlertTriangle}
              theme="amber"
            />
          </div>
        </section>

        {/* Alert Cards Section */}
        <section className="space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold text-slate-900">
              Alert Cards
            </h2>
            <p className="text-base text-slate-600 max-w-2xl mx-auto">
              Elegant status cards with animated squircle icons, pulsing status indicators, and refined duotone styling
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AlertCard
              title="6 students unmarked"
              description="Current class still needs attendance confirmation before you can proceed to the next session."
              icon={ShieldAlert}
              severity="attention"
              onClick={() => console.log('Navigate to attendance')}
            />

            <AlertCard
              title="Next class starting soon"
              description="Arabic class starts at 18:30 in Room 207. Make sure to prepare materials."
              icon={Clock}
              severity="info"
              onClick={() => console.log('View schedule')}
            />

            <AlertCard
              title="2 late arrivals today"
              description="Review late entry reasons before closing the day. Students require follow-up."
              icon={AlertTriangle}
              severity="urgent"
              onClick={() => console.log('Review late arrivals')}
            />

            <AlertCard
              title="All attendance submitted"
              description="Great work! All classes have been marked and synced successfully."
              icon={CheckCircle2}
              severity="positive"
            />
          </div>
        </section>

        {/* Interactive Examples */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              Interactive Examples
            </h2>
            <p className="text-sm text-slate-500">
              Hover and click to see the interactions
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <MetricCard
              label="Weekly Target"
              value="91%"
              change="On track to meet goal"
              changeType="positive"
              icon={Target}
              theme="emerald"
              onClick={() => alert('Clicked metric card!')}
            />

            <AlertCard
              title="System update available"
              description="A new version is ready. Update now to get the latest features."
              icon={AlertTriangle}
              severity="info"
              onClick={() => alert('Clicked alert card!')}
            />

            <MetricCard
              label="Response Time"
              value="1.2s"
              change="-0.3s improvement"
              changeType="positive"
              icon={Clock}
              theme="blue"
              onClick={() => alert('Clicked metric card!')}
            />
          </div>
        </section>

        {/* Design Specifications */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              Design Specifications
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="rounded-[14px] border border-slate-900/[0.05] bg-white/80 backdrop-blur-sm p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Spacing System
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>• 8px grid system (all spacing multiples of 8)</li>
                <li>• Card padding: 24px (p-6)</li>
                <li>• Gap between elements: 16px (gap-4)</li>
                <li>• Border radius: 14px (rounded-[14px])</li>
              </ul>
            </div>

            <div className="rounded-[14px] border border-slate-900/[0.05] bg-white/80 backdrop-blur-sm p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Glass Morphism
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>• Background: white/80 (80% opacity)</li>
                <li>• Backdrop blur: subtle blur effect</li>
                <li>• Border: 1px at 5% opacity</li>
                <li>• Shadow: soft, layered shadows</li>
              </ul>
            </div>

            <div className="rounded-[14px] border border-slate-900/[0.05] bg-white/80 backdrop-blur-sm p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Color Palette
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>• Attention: Soft Amber (amber-400/600)</li>
                <li>• Urgent: Muted Rose (rose-400/600)</li>
                <li>• Positive: Emerald (emerald-400/600)</li>
                <li>• Info: Soft Blue (blue-400/600)</li>
              </ul>
            </div>

            <div className="rounded-[14px] border border-slate-900/[0.05] bg-white/80 backdrop-blur-sm p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Typography
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>• Headers: semibold, slate-900</li>
                <li>• Body: regular, slate-500</li>
                <li>• Labels: uppercase, tracked, slate-400</li>
                <li>• Numbers: tabular-nums for alignment</li>
              </ul>
            </div>

            <div className="rounded-[14px] border border-slate-900/[0.05] bg-white/80 backdrop-blur-sm p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Icon Styling
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>• Squircle backgrounds (rounded-[10px])</li>
                <li>• Duotone effect with layered opacity</li>
                <li>• Size: 40x40px for alerts, 32x32px for metrics</li>
                <li>• Icon size: 20px for alerts, 16px for metrics</li>
              </ul>
            </div>

            <div className="rounded-[14px] border border-slate-900/[0.05] bg-white/80 backdrop-blur-sm p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Interactions
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>• Hover: lift -2px, enhanced shadow</li>
                <li>• Active: return to 0px</li>
                <li>• Transition: 200ms ease</li>
                <li>• Keyboard accessible (Enter/Space)</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Code Example */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              Usage Example
            </h2>
          </div>

          <div className="rounded-[14px] border border-slate-900/[0.05] bg-slate-900 p-6 overflow-x-auto">
            <pre className="text-xs text-slate-300 font-mono">
              <code>{`import { MetricCard, AlertCard } from '@/components/dashboard';
import { TrendingUp, AlertTriangle } from 'lucide-react';

// Metric Card
<MetricCard
  label="Attendance Rate"
  value="83.3%"
  change="+2.1% from yesterday"
  changeType="positive"
  icon={TrendingUp}
  theme="violet"
  onClick={() => console.log('Clicked')}
/>

// Alert Card
<AlertCard
  title="6 students unmarked"
  description="Current class needs attendance confirmation."
  icon={AlertTriangle}
  severity="attention"
  onClick={() => console.log('Clicked')}
/>`}</code>
            </pre>
          </div>
        </section>

      </div>
    </div>
  );
}
