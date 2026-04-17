/**
 * Progressive Loading Examples
 * 
 * Demonstrates how to implement progressive loading with skeletons
 * and smooth transitions in client components.
 */

'use client';

import { useState, useEffect } from 'react';
import { FadeIn, StaggeredFadeIn } from './fade-in';
import {
  PageHeaderSkeleton,
  SearchBarSkeleton,
  StudentCardSkeleton,
  StatCardsSkeleton,
  TableSkeleton,
} from './skeletons';

// Example 1: Simple Progressive Loading
export function SimpleProgressiveExample() {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    // Simulate data fetch
    setTimeout(() => {
      setData({ title: 'Dashboard', stats: [1, 2, 3, 4] });
      setIsLoading(false);
    }, 1000);
  }, []);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <PageHeaderSkeleton />
        <StatCardsSkeleton count={4} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <FadeIn>
        <h1 className="text-3xl font-bold">{data.title}</h1>
      </FadeIn>
      
      <FadeIn delay={0.1}>
        <div className="grid grid-cols-4 gap-4">
          {data.stats.map((stat: number, i: number) => (
            <div key={i} className="p-4 bg-white rounded-lg">
              Stat {stat}
            </div>
          ))}
        </div>
      </FadeIn>
    </div>
  );
}

// Example 2: Multi-Phase Progressive Loading
export function MultiPhaseProgressiveExample() {
  const [phase, setPhase] = useState(0);
  const [header, setHeader] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [content, setContent] = useState<any>(null);

  useEffect(() => {
    // Phase 1: Load header (100ms)
    setTimeout(() => {
      setHeader({ title: 'Students' });
      setPhase(1);
    }, 100);

    // Phase 2: Load stats (300ms)
    setTimeout(() => {
      setStats([1, 2, 3, 4]);
      setPhase(2);
    }, 300);

    // Phase 3: Load content (500ms)
    setTimeout(() => {
      setContent([1, 2, 3, 4, 5, 6]);
      setPhase(3);
    }, 500);
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Phase 1: Header */}
      {phase < 1 ? (
        <PageHeaderSkeleton />
      ) : (
        <FadeIn>
          <h1 className="text-3xl font-bold">{header.title}</h1>
        </FadeIn>
      )}

      {/* Phase 2: Stats */}
      {phase < 2 ? (
        <StatCardsSkeleton count={4} />
      ) : (
        <FadeIn delay={0.1}>
          <div className="grid grid-cols-4 gap-4">
            {stats.map((stat: number, i: number) => (
              <div key={i} className="p-4 bg-white rounded-lg">
                Stat {stat}
              </div>
            ))}
          </div>
        </FadeIn>
      )}

      {/* Phase 3: Content */}
      {phase < 3 ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <StudentCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {content.map((item: number, i: number) => (
            <FadeIn key={i} delay={0.15 + i * 0.05}>
              <div className="p-6 bg-white rounded-lg">
                Student {item}
              </div>
            </FadeIn>
          ))}
        </div>
      )}
    </div>
  );
}

// Example 3: Staggered List Loading
export function StaggeredListExample() {
  const [isLoading, setIsLoading] = useState(true);
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    setTimeout(() => {
      setItems([1, 2, 3, 4, 5, 6, 7, 8]);
      setIsLoading(false);
    }, 1000);
  }, []);

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <StudentCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      {items.map((item, index) => (
        <FadeIn key={item} delay={index * 0.05}>
          <div className="p-4 bg-white rounded-lg">
            Item {item}
          </div>
        </FadeIn>
      ))}
    </div>
  );
}

// Example 4: Search with Progressive Results
export function SearchProgressiveExample() {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const handleSearch = (value: string) => {
    setQuery(value);
    setIsSearching(true);
    setResults([]);

    // Simulate search
    setTimeout(() => {
      setResults([1, 2, 3, 4, 5]);
      setIsSearching(false);
    }, 500);
  };

  return (
    <div className="p-6 space-y-6">
      <FadeIn>
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search students..."
          className="w-full p-3 border rounded-lg"
        />
      </FadeIn>

      {isSearching ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <StudentCardSkeleton key={i} />
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-3 gap-4">
          {results.map((result, index) => (
            <FadeIn key={result} delay={index * 0.05}>
              <div className="p-6 bg-white rounded-lg">
                Result {result}
              </div>
            </FadeIn>
          ))}
        </div>
      ) : query ? (
        <FadeIn>
          <div className="text-center py-12 text-gray-500">
            No results found
          </div>
        </FadeIn>
      ) : null}
    </div>
  );
}

// Example 5: Table with Progressive Rows
export function TableProgressiveExample() {
  const [isLoading, setIsLoading] = useState(true);
  const [rows, setRows] = useState<any[]>([]);

  useEffect(() => {
    setTimeout(() => {
      setRows([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      setIsLoading(false);
    }, 1000);
  }, []);

  if (isLoading) {
    return (
      <div className="p-6">
        <TableSkeleton rows={10} columns={5} />
      </div>
    );
  }

  return (
    <div className="p-6">
      <FadeIn>
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Class</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Grade</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <FadeIn key={row} delay={index * 0.03}>
                <tr className="border-b">
                  <td className="p-3">Student {row}</td>
                  <td className="p-3">Class {row}</td>
                  <td className="p-3">Present</td>
                  <td className="p-3">A</td>
                  <td className="p-3">
                    <button className="text-blue-600">View</button>
                  </td>
                </tr>
              </FadeIn>
            ))}
          </tbody>
        </table>
      </FadeIn>
    </div>
  );
}

// Example 6: Dashboard with Independent Sections
export function DashboardProgressiveExample() {
  const [headerLoaded, setHeaderLoaded] = useState(false);
  const [statsLoaded, setStatsLoaded] = useState(false);
  const [chartsLoaded, setChartsLoaded] = useState(false);
  const [activityLoaded, setActivityLoaded] = useState(false);

  useEffect(() => {
    // Load sections independently
    setTimeout(() => setHeaderLoaded(true), 100);
    setTimeout(() => setStatsLoaded(true), 300);
    setTimeout(() => setChartsLoaded(true), 500);
    setTimeout(() => setActivityLoaded(true), 700);
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Header Section */}
      {!headerLoaded ? (
        <PageHeaderSkeleton />
      ) : (
        <FadeIn>
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-gray-600">Welcome back!</p>
          </div>
        </FadeIn>
      )}

      {/* Stats Section */}
      {!statsLoaded ? (
        <StatCardsSkeleton count={4} />
      ) : (
        <FadeIn delay={0.1}>
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-6 bg-white rounded-lg">
                <div className="text-2xl font-bold">{i * 100}</div>
                <div className="text-gray-600">Metric {i}</div>
              </div>
            ))}
          </div>
        </FadeIn>
      )}

      <div className="grid grid-cols-2 gap-6">
        {/* Charts Section */}
        <div>
          {!chartsLoaded ? (
            <div className="bg-white rounded-lg p-6">
              <div className="h-64 bg-gray-200 animate-pulse rounded" />
            </div>
          ) : (
            <FadeIn delay={0.2}>
              <div className="bg-white rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4">Analytics</h2>
                <div className="h-64 bg-gradient-to-br from-purple-100 to-blue-100 rounded" />
              </div>
            </FadeIn>
          )}
        </div>

        {/* Activity Section */}
        <div>
          {!activityLoaded ? (
            <div className="bg-white rounded-lg p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 animate-pulse rounded" />
              ))}
            </div>
          ) : (
            <FadeIn delay={0.3}>
              <div className="bg-white rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="p-3 bg-gray-50 rounded">
                      Activity {i}
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>
          )}
        </div>
      </div>
    </div>
  );
}
