// Principal Dashboard Type Definitions

export type NavigationSection = 'overview' | 'insights' | 'alerts' | 'explore' | 'control';

export type ExploreMode = 
  | 'select-domain'      // What to explore?
  | 'select-scope'       // School/Grade/Class?
  | 'select-metric'      // Attendance/Behavior/Exits?
  | 'select-timeframe'   // Today/Week/Month?
  | 'results'            // Show results
  | 'drill-down';        // Deep dive

export type ExploreDomain = 'attendance' | 'behavior' | 'exits' | 'students';
export type ExploreScope = 'school' | 'grade' | 'class' | 'compare';
export type ExploreMetric = 'overview' | 'trends' | 'patterns' | 'anomalies';
export type ExploreTimeframe = 'today' | 'week' | 'month' | 'custom';

export interface ExploreState {
  mode: ExploreMode;
  domain: ExploreDomain | null;
  scope: ExploreScope | null;
  scopeId: string | null; // e.g., "grade-10" or "class-11-أ"
  metric: ExploreMetric | null;
  timeframe: ExploreTimeframe | null;
  customRange?: { start: string; end: string };
  drillDownPath: string[]; // Breadcrumb trail
}

export interface InsightCard {
  id: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  description: string;
  explanation: string; // AI-generated explanation
  suggestedAction: string;
  actionLabel: string;
  actionTarget: ExploreState; // Where to navigate
  icon: string;
  color: string;
  bgColor: string;
  timestamp: string;
  dismissed: boolean;
}

export interface AlertItem {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  timestamp: string;
  category: 'attendance' | 'behavior' | 'exit' | 'system';
  actionRequired: boolean;
  actionLabel?: string;
  actionTarget?: ExploreState;
  acknowledged: boolean;
}

export interface MetricCard {
  label: string;
  value: string | number;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  icon: string;
  color: string;
  bgColor: string;
}

export interface ComparisonGroup {
  id: string;
  label: string;
  metrics: Record<string, number>;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface ChartDataPoint {
  label: string;
  value: number;
  metadata?: Record<string, any>;
}

export interface DashboardState {
  currentSection: NavigationSection;
  exploreState: ExploreState;
  dismissedInsights: string[];
  acknowledgedAlerts: string[];
  recentSearches: string[];
  favoriteViews: ExploreState[];
}
