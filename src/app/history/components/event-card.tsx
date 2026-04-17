import { ArrowRight, Clock, CheckCircle2, AlertTriangle, Zap } from "lucide-react";
import Link from "next/link";
import type { HistoryEvent } from "@/lib/api/history";
import { getEventIcon, getEventColor, getIconColor } from "../lib/utils";

interface EventCardProps {
  event: HistoryEvent;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <Link
      href={`/history/${event.type}?${event.type}Id=${event.id}`}
      className={`group block w-full text-left p-5 rounded-3xl border-3 transition-all hover:scale-[1.02] hover:shadow-2xl active:scale-[0.98] ${getEventColor(
        event.type,
        event.status
      )}`}
    >
      <div className="flex items-start gap-4">
        {/* Icon with pulse animation */}
        <div className={`relative p-4 rounded-2xl ${getIconColor(event.type, event.status)} group-hover:scale-110 transition-transform`}>
          {getEventIcon(event.type)}
          {event.status === 'alert' && (
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1">
              <h3 className="font-black text-lg text-gray-900 group-hover:text-blue-600 transition-colors">
                {event.title}
              </h3>
              {event.subtitle && (
                <p className="text-sm text-gray-600 font-semibold mt-1">
                  {event.subtitle}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 bg-white/80 backdrop-blur-sm rounded-xl text-sm font-bold text-gray-700 shadow-sm">
                {event.timestamp.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </span>
            </div>
          </div>

          {/* Metadata */}
          <EventMetadata event={event} />
        </div>

        {/* Arrow with animation */}
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white/50 group-hover:bg-white group-hover:scale-110 transition-all">
          <ArrowRight className="w-5 h-5 text-gray-600 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
}

function EventMetadata({ event }: { event: HistoryEvent }) {
  return (
    <div className="flex flex-wrap gap-2">
      {event.type === "attendance" && (
        <>
          <MetadataBadge icon={<CheckCircle2 className="w-3.5 h-3.5" />} color="green">
            {event.metadata.present} Present
          </MetadataBadge>
          <MetadataBadge icon={<AlertTriangle className="w-3.5 h-3.5" />} color="red">
            {event.metadata.absent} Absent
          </MetadataBadge>
          <MetadataBadge icon={<Clock className="w-3.5 h-3.5" />} color="orange">
            {event.metadata.late} Late
          </MetadataBadge>
          <MetadataBadge icon={<Zap className="w-3.5 h-3.5" />} color="blue">
            {event.metadata.method}
          </MetadataBadge>
        </>
      )}

      {event.type === "exit" && (
        <>
          <MetadataBadge color="purple">
            📍 {event.metadata.destination}
          </MetadataBadge>
          <MetadataBadge color="purple">
            ⏱️ {event.metadata.duration} min
          </MetadataBadge>
          {event.metadata.status === "overdue" && (
            <MetadataBadge color="red" pulse>
              ⚠️ Overdue
            </MetadataBadge>
          )}
        </>
      )}

      {event.type === "behavior" && (
        <>
          <MetadataBadge color="orange">
            👤 {event.metadata.student}
          </MetadataBadge>
          <MetadataBadge color="red">
            ⚠️ Teacher Level
          </MetadataBadge>
        </>
      )}

      {event.type === "transfer" && (
        <>
          <MetadataBadge color="yellow">
            👨‍🏫 {event.metadata.from}
          </MetadataBadge>
          <MetadataBadge color="yellow">
            ⏱️ {event.metadata.duration} min
          </MetadataBadge>
        </>
      )}

      {event.type === "notification" && (
        <>
          <MetadataBadge color="green">
            👤 {event.metadata.student}
          </MetadataBadge>
          <MetadataBadge color="green">
            ✅ {event.metadata.status}
          </MetadataBadge>
        </>
      )}
    </div>
  );
}

interface MetadataBadgeProps {
  children: React.ReactNode;
  color: "green" | "red" | "orange" | "blue" | "purple" | "yellow";
  icon?: React.ReactNode;
  pulse?: boolean;
}

function MetadataBadge({ children, color, icon, pulse }: MetadataBadgeProps) {
  const colors = {
    green: "bg-green-100 text-green-700 border-green-200",
    red: "bg-red-100 text-red-700 border-red-200",
    orange: "bg-orange-100 text-orange-700 border-orange-200",
    blue: "bg-blue-100 text-blue-700 border-blue-200",
    purple: "bg-purple-100 text-purple-700 border-purple-200",
    yellow: "bg-yellow-100 text-yellow-700 border-yellow-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border-2 ${colors[color]} ${
        pulse ? "animate-pulse" : ""
      }`}
    >
      {icon}
      {children}
    </span>
  );
}
