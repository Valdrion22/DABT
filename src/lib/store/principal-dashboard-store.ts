import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  DashboardState,
  NavigationSection,
  ExploreState,
  ExploreMode,
  ExploreDomain,
  ExploreScope,
  ExploreMetric,
  ExploreTimeframe,
} from '@/lib/types/principal-dashboard';

interface PrincipalDashboardStore extends DashboardState {
  // Navigation
  setSection: (section: NavigationSection) => void;
  
  // Explore flow
  setExploreMode: (mode: ExploreMode) => void;
  setExploreDomain: (domain: ExploreDomain) => void;
  setExploreScope: (scope: ExploreScope, scopeId?: string) => void;
  setExploreMetric: (metric: ExploreMetric) => void;
  setExploreTimeframe: (timeframe: ExploreTimeframe, customRange?: { start: string; end: string }) => void;
  addToDrillDownPath: (path: string) => void;
  goBackInDrillDown: () => void;
  resetExplore: () => void;
  
  // Insights & Alerts
  dismissInsight: (id: string) => void;
  acknowledgeAlert: (id: string) => void;
  
  // Favorites & History
  addToRecentSearches: (search: string) => void;
  addToFavorites: (state: ExploreState) => void;
  removeFromFavorites: (index: number) => void;
  
  // URL sync
  getExploreStateFromURL: () => ExploreState | null;
  setExploreStateToURL: () => void;
}

const initialExploreState: ExploreState = {
  mode: 'select-domain',
  domain: null,
  scope: null,
  scopeId: null,
  metric: null,
  timeframe: null,
  drillDownPath: [],
};

export const usePrincipalDashboardStore = create<PrincipalDashboardStore>()(
  persist(
    (set, get) => ({
      // Initial state
      currentSection: 'overview',
      exploreState: initialExploreState,
      dismissedInsights: [],
      acknowledgedAlerts: [],
      recentSearches: [],
      favoriteViews: [],

      // Navigation
      setSection: (section) => set({ currentSection: section }),

      // Explore flow
      setExploreMode: (mode) =>
        set((state) => ({
          exploreState: { ...state.exploreState, mode },
        })),

      setExploreDomain: (domain) =>
        set((state) => ({
          exploreState: {
            ...state.exploreState,
            domain,
            mode: 'select-scope',
          },
        })),

      setExploreScope: (scope, scopeId) =>
        set((state) => ({
          exploreState: {
            ...state.exploreState,
            scope,
            scopeId: scopeId || null,
            mode: 'select-metric',
          },
        })),

      setExploreMetric: (metric) =>
        set((state) => ({
          exploreState: {
            ...state.exploreState,
            metric,
            mode: 'select-timeframe',
          },
        })),

      setExploreTimeframe: (timeframe, customRange) =>
        set((state) => ({
          exploreState: {
            ...state.exploreState,
            timeframe,
            customRange,
            mode: 'results',
          },
        })),

      addToDrillDownPath: (path) =>
        set((state) => ({
          exploreState: {
            ...state.exploreState,
            drillDownPath: [...state.exploreState.drillDownPath, path],
            mode: 'drill-down',
          },
        })),

      goBackInDrillDown: () =>
        set((state) => {
          const newPath = [...state.exploreState.drillDownPath];
          newPath.pop();
          return {
            exploreState: {
              ...state.exploreState,
              drillDownPath: newPath,
              mode: newPath.length > 0 ? 'drill-down' : 'results',
            },
          };
        }),

      resetExplore: () =>
        set({
          exploreState: initialExploreState,
        }),

      // Insights & Alerts
      dismissInsight: (id) =>
        set((state) => ({
          dismissedInsights: [...state.dismissedInsights, id],
        })),

      acknowledgeAlert: (id) =>
        set((state) => ({
          acknowledgedAlerts: [...state.acknowledgedAlerts, id],
        })),

      // Favorites & History
      addToRecentSearches: (search) =>
        set((state) => ({
          recentSearches: [search, ...state.recentSearches.filter((s) => s !== search)].slice(0, 10),
        })),

      addToFavorites: (exploreState) =>
        set((state) => ({
          favoriteViews: [...state.favoriteViews, exploreState],
        })),

      removeFromFavorites: (index) =>
        set((state) => ({
          favoriteViews: state.favoriteViews.filter((_, i) => i !== index),
        })),

      // URL sync
      getExploreStateFromURL: () => {
        if (typeof window === 'undefined') return null;
        
        const params = new URLSearchParams(window.location.search);
        const domain = params.get('domain') as ExploreDomain | null;
        const scope = params.get('scope') as ExploreScope | null;
        const scopeId = params.get('scopeId');
        const metric = params.get('metric') as ExploreMetric | null;
        const timeframe = params.get('timeframe') as ExploreTimeframe | null;
        
        if (!domain) return null;
        
        return {
          mode: 'results' as ExploreMode,
          domain,
          scope,
          scopeId,
          metric,
          timeframe,
          drillDownPath: [],
        };
      },

      setExploreStateToURL: () => {
        if (typeof window === 'undefined') return;
        
        const state = get().exploreState;
        const params = new URLSearchParams();
        
        if (state.domain) params.set('domain', state.domain);
        if (state.scope) params.set('scope', state.scope);
        if (state.scopeId) params.set('scopeId', state.scopeId);
        if (state.metric) params.set('metric', state.metric);
        if (state.timeframe) params.set('timeframe', state.timeframe);
        
        const newURL = `${window.location.pathname}?${params.toString()}`;
        window.history.pushState({}, '', newURL);
      },
    }),
    {
      name: 'principal-dashboard-storage',
      partialize: (state) => ({
        dismissedInsights: state.dismissedInsights,
        acknowledgedAlerts: state.acknowledgedAlerts,
        recentSearches: state.recentSearches,
        favoriteViews: state.favoriteViews,
      }),
    }
  )
);
