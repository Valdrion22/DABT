'use client';

/**
 * Empty States Showcase
 * Demo page showing all available empty state components
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AttendanceEmptyState,
  BehaviorEmptyState,
  BehaviorNeedsAttentionEmptyState,
  ExitRequestsEmptyState,
  ActiveExitsEmptyState,
  LateReturnAlertsEmptyState,
  NotificationsEmptyState,
  UnreadNotificationsEmptyState,
  StudentsEmptyState,
  ConsentFormsEmptyState,
  TimelineEmptyState,
  RecordsEmptyState,
  IncidentsEmptyState,
  ReferralsEmptyState,
  HealthCardsEmptyState,
  HealthChecksEmptyState,
  SponsorsEmptyState,
  GenericEmptyState,
  ScheduleEmptyState,
  AuditTrailEmptyState,
  AttendanceIssuesEmptyState,
  ClassesEmptyState,
  ReportsEmptyState,
  MessagesEmptyState,
  AssignmentsEmptyState,
  GradesEmptyState,
  SearchEmptyState,
  PaymentsEmptyState,
} from '@/components/ui/empty-states';
import { Plus } from 'lucide-react';

type Size = 'sm' | 'md' | 'lg';
type Language = 'ar' | 'en';

const emptyStates = [
  // Academic & Learning
  {
    category: 'Academic & Learning',
    items: [
      { name: 'ClassesEmptyState', component: ClassesEmptyState, description: 'Empty class lists or sections' },
      { name: 'AssignmentsEmptyState', component: AssignmentsEmptyState, description: 'Empty assignment lists' },
      { name: 'GradesEmptyState', component: GradesEmptyState, description: 'Empty grade records' },
      { name: 'ScheduleEmptyState', component: ScheduleEmptyState, description: 'Empty schedules' },
    ],
  },
  // Student Management
  {
    category: 'Student Management',
    items: [
      { name: 'StudentsEmptyState', component: StudentsEmptyState, description: 'Empty student lists' },
      { name: 'AttendanceEmptyState', component: AttendanceEmptyState, description: 'Empty attendance records' },
      { name: 'AttendanceIssuesEmptyState', component: AttendanceIssuesEmptyState, description: 'No attendance problems' },
    ],
  },
  // Behavior & Discipline
  {
    category: 'Behavior & Discipline',
    items: [
      { name: 'BehaviorEmptyState', component: BehaviorEmptyState, description: 'Empty behavior records' },
      { name: 'BehaviorNeedsAttentionEmptyState', component: BehaviorNeedsAttentionEmptyState, description: 'No students needing attention' },
      { name: 'IncidentsEmptyState', component: IncidentsEmptyState, description: 'Empty incident reports' },
      { name: 'ReferralsEmptyState', component: ReferralsEmptyState, description: 'Empty referral lists' },
    ],
  },
  // Exit Management
  {
    category: 'Exit Management',
    items: [
      { name: 'ExitRequestsEmptyState', component: ExitRequestsEmptyState, description: 'Empty exit requests' },
      { name: 'ActiveExitsEmptyState', component: ActiveExitsEmptyState, description: 'No active exits' },
      { name: 'LateReturnAlertsEmptyState', component: LateReturnAlertsEmptyState, description: 'No late returns' },
    ],
  },
  // Communication
  {
    category: 'Communication',
    items: [
      { name: 'NotificationsEmptyState', component: NotificationsEmptyState, description: 'Empty notification lists' },
      { name: 'UnreadNotificationsEmptyState', component: UnreadNotificationsEmptyState, description: 'No unread notifications' },
      { name: 'MessagesEmptyState', component: MessagesEmptyState, description: 'Empty message inboxes' },
    ],
  },
  // Forms & Documents
  {
    category: 'Forms & Documents',
    items: [
      { name: 'ConsentFormsEmptyState', component: ConsentFormsEmptyState, description: 'Empty consent form lists' },
      { name: 'HealthCardsEmptyState', component: HealthCardsEmptyState, description: 'Empty health records' },
      { name: 'HealthChecksEmptyState', component: HealthChecksEmptyState, description: 'No health checks' },
    ],
  },
  // Reports & Analytics
  {
    category: 'Reports & Analytics',
    items: [
      { name: 'ReportsEmptyState', component: ReportsEmptyState, description: 'Empty report lists' },
      { name: 'TimelineEmptyState', component: TimelineEmptyState, description: 'Empty timelines' },
      { name: 'RecordsEmptyState', component: RecordsEmptyState, description: 'Empty record lists' },
      { name: 'AuditTrailEmptyState', component: AuditTrailEmptyState, description: 'Empty audit trails' },
    ],
  },
  // Finance
  {
    category: 'Finance',
    items: [
      { name: 'PaymentsEmptyState', component: PaymentsEmptyState, description: 'Empty payment records' },
      { name: 'SponsorsEmptyState', component: SponsorsEmptyState, description: 'Empty sponsor lists' },
    ],
  },
  // Search & General
  {
    category: 'Search & General',
    items: [
      { name: 'SearchEmptyState', component: SearchEmptyState, description: 'Empty search results' },
      { name: 'GenericEmptyState', component: GenericEmptyState, description: 'Fallback for any empty list' },
    ],
  },
];

export default function EmptyStatesShowcase() {
  const [size, setSize] = useState<Size>('md');
  const [language, setLanguage] = useState<Language>('en');
  const [showActions, setShowActions] = useState(true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Empty States Showcase
          </h1>
          <p className="text-lg text-slate-600">
            Beautiful, animated empty state components for every context
          </p>
        </div>

        {/* Controls */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Display Options</CardTitle>
            <CardDescription>
              Customize how empty states are displayed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-6">
              {/* Size Control */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  Size
                </label>
                <div className="flex gap-2">
                  {(['sm', 'md', 'lg'] as Size[]).map((s) => (
                    <Button
                      key={s}
                      variant={size === s ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSize(s)}
                    >
                      {s.toUpperCase()}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Language Control */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  Language
                </label>
                <div className="flex gap-2">
                  <Button
                    variant={language === 'en' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setLanguage('en')}
                  >
                    English
                  </Button>
                  <Button
                    variant={language === 'ar' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setLanguage('ar')}
                  >
                    العربية
                  </Button>
                </div>
              </div>

              {/* Action Button Control */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  Action Button
                </label>
                <div className="flex gap-2">
                  <Button
                    variant={showActions ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setShowActions(!showActions)}
                  >
                    {showActions ? 'Shown' : 'Hidden'}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Empty States Grid */}
        {emptyStates.map((category) => (
          <div key={category.category} className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-slate-900">
                {category.category}
              </h2>
              <Badge variant="outline" className="text-sm">
                {category.items.length} components
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.items.map((item) => {
                const Component = item.component;
                return (
                  <Card
                    key={item.name}
                    className="hover:shadow-lg transition-shadow border-2"
                  >
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-mono text-sm">
                        {item.name}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        {item.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="bg-gradient-to-br from-white to-slate-50 rounded-lg">
                      <Component
                        size={size}
                        language={language}
                        action={
                          showActions ? (
                            <Button size="sm" className="gap-2">
                              <Plus className="h-4 w-4" />
                              Take Action
                            </Button>
                          ) : undefined
                        }
                      />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}

        {/* Footer */}
        <Card className="mt-12 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="py-8 text-center">
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              🎨 Total: {emptyStates.reduce((acc, cat) => acc + cat.items.length, 0)} Empty States
            </h3>
            <p className="text-slate-600 mb-4">
              Each with custom SVG animations, bilingual support, and responsive sizing
            </p>
            <div className="flex justify-center gap-4">
              <Badge variant="outline" className="text-sm">
                Framer Motion
              </Badge>
              <Badge variant="outline" className="text-sm">
                SVG Animations
              </Badge>
              <Badge variant="outline" className="text-sm">
                Bilingual
              </Badge>
              <Badge variant="outline" className="text-sm">
                Responsive
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
