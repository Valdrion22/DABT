// ============================================
// LESSON SWAP TYPES
// ============================================

export type SwapType = 'today_only' | 'specific_days' | 'permanent';
export type SwapStatus = 'pending' | 'approved' | 'rejected' | 'cancelled' | 'expired';

export interface LessonSwapRequest {
  id: number;
  school_id: number;
  
  // Requester (Teacher A)
  requester_teacher_id: number;
  requester_teacher_name: string;
  requester_schedule_id: number;
  requester_lesson: {
    period_number: number;
    start_time: string;
    end_time: string;
    subject: string;
    room: string;
    class_name: string;
  };
  
  // Target (Teacher B)
  target_teacher_id: number;
  target_teacher_name: string;
  target_schedule_id: number;
  target_lesson: {
    period_number: number;
    start_time: string;
    end_time: string;
    subject: string;
    room: string;
    class_name: string;
  };
  
  // Swap Details
  swap_type: SwapType;
  start_date: string; // ISO date
  end_date?: string; // ISO date, null for permanent
  specific_dates?: string[]; // ISO dates for specific_days type
  
  // Status
  status: SwapStatus;
  
  // Notes
  requester_notes?: string;
  target_response_notes?: string;
  
  // Timestamps
  created_at: string;
  responded_at?: string;
  expires_at?: string;
}

export interface CreateSwapRequestPayload {
  requester_schedule_id: number;
  target_teacher_id: number;
  target_schedule_id: number;
  swap_type: SwapType;
  start_date: string;
  end_date?: string;
  specific_dates?: string[];
  requester_notes?: string;
}

export interface RespondToSwapRequestPayload {
  swap_request_id: number;
  action: 'approve' | 'reject';
  response_notes?: string;
}

export interface TeacherScheduleWithSwaps {
  schedule_id: number;
  class_id: number;
  class_name: string;
  period_number: number;
  start_time: string;
  end_time: string;
  subject: string;
  room: string;
  is_swapped: boolean;
  swap_with_teacher_id?: number;
  swap_with_teacher_name?: string;
}

export interface SwapSummary {
  pending_requests_sent: number;
  pending_requests_received: number;
  active_swaps_today: number;
  upcoming_swaps: number;
}
