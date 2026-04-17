import type { HistoryEvent } from "@/lib/api/history";

export const mockEvents: HistoryEvent[] = [
  {
    id: "1",
    type: "attendance",
    timestamp: new Date("2024-10-24T10:15:00"),
    title: "Attendance Log: Period 4",
    subtitle: "Advanced Mathematics",
    metadata: {
      present: 28,
      absent: 2,
      late: 1,
      duration: 75,
      method: "QR Scan"
    },
    status: "completed"
  },
  {
    id: "2",
    type: "exit",
    timestamp: new Date("2024-10-24T12:40:00"),
    title: "Sebastian Thorne",
    subtitle: "Hallway Pass",
    metadata: {
      destination: "School Library",
      duration: 22,
      status: "overdue",
      expected: 20
    },
    status: "alert"
  },
  {
    id: "3",
    type: "behavior",
    timestamp: new Date("2024-10-24T10:16:00"),
    title: "Behavior Incident",
    subtitle: "Art Studio",
    metadata: {
      student: "Clara Higgins",
      violation: "Inappropriate use of workshop equipment after warnings",
      level: "teacher"
    },
    status: "pending"
  },
  {
    id: "4",
    type: "transfer",
    timestamp: new Date("2024-10-24T08:45:00"),
    title: "Student Received",
    subtitle: "ext-032",
    metadata: {
      student: "Marcus Wright",
      from: "Mrs. Linda Marx",
      reason: "Classroom Conflict Disturbance",
      duration: 45
    },
    status: "completed"
  },
  {
    id: "5",
    type: "notification",
    timestamp: new Date("2024-10-24T10:20:00"),
    title: "Absence Alert Sent",
    subtitle: "Parent: Marcius Thorne • WhatsApp",
    metadata: {
      student: "Jordan Peterson",
      method: "WhatsApp",
      status: "delivered"
    },
    status: "completed"
  }
];
