import { Search, Calendar, BookOpen, Filter } from "lucide-react";

type EventType = "attendance" | "exit" | "behavior" | "transfer" | "notification" | "late";

interface FiltersProps {
  dateRange: "today" | "week" | "month" | "custom";
  selectedClass: string;
  selectedEventType: EventType | "all";
  searchQuery: string;
  onDateRangeChange: (range: "today" | "week" | "month" | "custom") => void;
  onClassChange: (classId: string) => void;
  onEventTypeChange: (type: EventType | "all") => void;
  onSearchChange: (query: string) => void;
}

export function Filters({
  dateRange,
  selectedClass,
  selectedEventType,
  searchQuery,
  onDateRangeChange,
  onClassChange,
  onEventTypeChange,
  onSearchChange,
}: FiltersProps) {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-lg border-2 border-gray-100">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-purple-100 rounded-xl">
          <Filter className="w-5 h-5 text-purple-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Filters</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Date Range */}
        <div>
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3">
            <Calendar className="w-4 h-4 text-blue-500" />
            Date Range
          </label>
          <div className="flex flex-wrap gap-2">
            {(["today", "week", "month", "custom"] as const).map((range) => (
              <button
                key={range}
                onClick={() => onDateRangeChange(range)}
                className={`px-4 py-2.5 text-sm font-bold rounded-2xl transition-all ${
                  dateRange === range
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg scale-105"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105 active:scale-95"
                }`}
              >
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Class Filter */}
        <div>
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3">
            <BookOpen className="w-4 h-4 text-green-500" />
            Class
          </label>
          <select
            value={selectedClass}
            onChange={(e) => onClassChange(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-2xl font-semibold text-gray-700 focus:ring-4 focus:ring-green-200 focus:border-green-500 transition-all cursor-pointer hover:bg-gray-100"
          >
            <option value="all">All Classes</option>
            <option value="grade-11-art">Grade 11 - Art History</option>
            <option value="grade-10-math">Grade 10 - Mathematics</option>
          </select>
        </div>

        {/* Event Type Filter */}
        <div>
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3">
            <Filter className="w-4 h-4 text-purple-500" />
            Event Type
          </label>
          <select
            value={selectedEventType}
            onChange={(e) => onEventTypeChange(e.target.value as EventType | "all")}
            className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-2xl font-semibold text-gray-700 focus:ring-4 focus:ring-purple-200 focus:border-purple-500 transition-all cursor-pointer hover:bg-gray-100"
          >
            <option value="all">All Event Types</option>
            <option value="attendance">📚 Attendance</option>
            <option value="exit">🚪 Exits</option>
            <option value="behavior">⚠️ Behavior</option>
            <option value="transfer">🔄 Transfers</option>
            <option value="notification">📧 Notifications</option>
          </select>
        </div>

        {/* Search */}
        <div>
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3">
            <Search className="w-4 h-4 text-orange-500" />
            Search Student
          </label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Type student name..."
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-2xl font-semibold text-gray-700 placeholder:text-gray-400 focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all hover:bg-gray-100"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
