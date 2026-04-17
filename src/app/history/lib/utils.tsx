import { CheckCircle, ArrowRight, AlertCircle, Calendar, Clock } from "lucide-react";

type EventType = "attendance" | "exit" | "behavior" | "transfer" | "notification" | "late";

export function getEventIcon(type: EventType) {
  switch (type) {
    case "attendance":
      return <CheckCircle className="w-5 h-5" />;
    case "exit":
      return <ArrowRight className="w-5 h-5" />;
    case "behavior":
      return <AlertCircle className="w-5 h-5" />;
    case "transfer":
      return <ArrowRight className="w-5 h-5 rotate-180" />;
    case "notification":
      return <Calendar className="w-5 h-5" />;
    default:
      return <Clock className="w-5 h-5" />;
  }
}

export function getEventColor(type: EventType, status?: string) {
  if (status === "alert") return "border-red-200 bg-red-50";
  if (status === "pending") return "border-orange-200 bg-orange-50";
  
  switch (type) {
    case "attendance":
      return "border-blue-200 bg-blue-50";
    case "exit":
      return "border-purple-200 bg-purple-50";
    case "behavior":
      return "border-red-200 bg-red-50";
    case "transfer":
      return "border-yellow-200 bg-yellow-50";
    case "notification":
      return "border-green-200 bg-green-50";
    default:
      return "border-zinc-200 bg-zinc-50";
  }
}

export function getIconColor(type: EventType, status?: string) {
  if (status === "alert") return "text-red-600 bg-red-100";
  if (status === "pending") return "text-orange-600 bg-orange-100";
  
  switch (type) {
    case "attendance":
      return "text-blue-600 bg-blue-100";
    case "exit":
      return "text-purple-600 bg-purple-100";
    case "behavior":
      return "text-red-600 bg-red-100";
    case "transfer":
      return "text-yellow-600 bg-yellow-100";
    case "notification":
      return "text-green-600 bg-green-100";
    default:
      return "text-zinc-600 bg-zinc-100";
  }
}
