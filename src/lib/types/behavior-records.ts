/**
 * Behavior Records Types
 * For stars/faults tracking system
 */

export interface BehaviorRecord {
  id: string;
  student_id: number;
  type: 'star' | 'fault';
  reason: string;
  reason_ar: string;
  assigned_by: string;
  assigned_by_ar: string;
  assigned_at: number;
  category: string;
  category_ar: string;
}

export interface StudentBehaviorSummary {
  student_id: number;
  stars: BehaviorRecord[];
  faults: BehaviorRecord[];
  total_stars: number;
  total_faults: number;
}

export function getStudentBehaviorSummary(studentId: number): StudentBehaviorSummary | null {
  void studentId;
  return null;
}
