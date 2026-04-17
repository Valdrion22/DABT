"use client";

import { useState } from "react";
import { Calendar, Clock } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useSupabaseAuth } from "@/hooks/use-supabase-auth";
import { Header } from "./components/header";
import { Filters } from "./components/filters";
import { EventCard } from "./components/event-card";
import { useHistory } from "./hooks/use-history";
import { mockEvents } from "./lib/mock-data";

type EventType = "attendance" | "exit" | "behavior" | "transfer" | "notification" | "late";

export default function HistoryPage() {
  const { user } = useSupabaseAuth();
  const [dateRange, setDateRange] = useState<"today" | "week" | "month" | "custom">("today");
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [selectedEventType, setSelectedEventType] = useState<EventType | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { events, isLoading } = useHistory({
    dateRange,
    eventType: selectedEventType,
    userId: user?.id
  });

  // Filter events based on search query
  const filteredEvents = events.filter(event => {
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      return (
        event.title.toLowerCase().includes(searchLower) ||
        event.subtitle?.toLowerCase().includes(searchLower) ||
        event.metadata?.student?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  // Use real data if available, otherwise show mock data
  const displayEvents = isLoading ? [] : (filteredEvents.length > 0 ? filteredEvents : mockEvents);

  return (
    <DashboardLayout>
      <div className="w-full min-h-full">
        <div className="mx-auto max-w-[1600px] space-y-8">
          <Header />
          
          <Filters
            dateRange={dateRange}
            selectedClass={selectedClass}
            selectedEventType={selectedEventType}
            searchQuery={searchQuery}
            onDateRangeChange={setDateRange}
            onClassChange={setSelectedClass}
            onEventTypeChange={setSelectedEventType}
            onSearchChange={setSearchQuery}
          />

          {/* Timeline */}
          <div className="space-y-6">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mb-4" />
                <p className="text-lg font-semibold text-blue-900">Loading history...</p>
              </div>
            ) : displayEvents.length === 0 ? (
              <div className="text-center py-12 text-zinc-500">
                No events found for the selected filters
              </div>
            ) : (
              <>
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <Calendar className="w-5 h-5 text-zinc-400" />
                    <h2 className="text-lg font-semibold text-zinc-900">
                      {dateRange === 'today' ? 'Today' : 'Recent Events'}
                    </h2>
                  </div>

                  <div className="space-y-3">
                    {displayEvents.map((event) => (
                      <EventCard key={event.id} event={event} />
                    ))}
                  </div>
                </div>

                {dateRange !== 'today' && (
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <Clock className="w-5 h-5 text-zinc-400" />
                      <h2 className="text-lg font-semibold text-zinc-900">Earlier</h2>
                    </div>
                    <div className="text-center py-8 text-zinc-500">
                      Showing recent events
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
