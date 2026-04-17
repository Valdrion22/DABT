import { useState, useEffect } from "react";
import { getHistoryEventsClient } from "@/lib/api/history/client";
import type { HistoryEvent } from "@/lib/api/history";

type EventType = "attendance" | "exit" | "behavior" | "transfer" | "notification" | "late";

interface UseHistoryProps {
  dateRange: "today" | "week" | "month" | "custom";
  eventType: EventType | "all";
  userId?: string;
}

export function useHistory({ dateRange, eventType, userId }: UseHistoryProps) {
  const [events, setEvents] = useState<HistoryEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    
    loadEvents();
  }, [dateRange, eventType, userId]);

  const loadEvents = async () => {
    setIsLoading(true);
    try {
      const data = await getHistoryEventsClient({
        dateRange,
        eventType: eventType === 'all' ? undefined : eventType
      });
      setEvents(data);
    } catch (error) {
      console.error('Error loading history events:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return { events, isLoading, reload: loadEvents };
}
