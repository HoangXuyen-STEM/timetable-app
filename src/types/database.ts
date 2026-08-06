export interface Teacher {
  id: string;
  name: string;
  code: string;
  email?: string;
  phone?: string;
  color: string;
  max_periods_per_day: number;
  unavailable_slots?: Array<{ day: number; period: number }>;
  created_at?: string;
}

export interface ClassItem {
  id: string;
  name: string;
  grade: number;
  main_teacher_id?: string;
  created_at?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  color: string;
  requires_special_room: boolean;
  created_at?: string;
}

export interface Assignment {
  id: string;
  class_id: string;
  subject_id: string;
  teacher_id: string;
  periods_per_week: number;
  created_at?: string;
  // Joined fields
  class?: ClassItem;
  subject?: Subject;
  teacher?: Teacher;
}

export interface ScheduleEntry {
  id: string;
  day_of_week: number; // 2..7 (Mon..Sat)
  period_no: number; // 1..10 (1-5 Sáng, 6-10 Chiều)
  class_id: string;
  subject_id: string;
  teacher_id: string;
  created_at?: string;
  updated_at?: string;
  // Joined fields for UI
  subject?: Subject;
  teacher?: Teacher;
  class?: ClassItem;
}

export interface ConflictError {
  type: 'TEACHER_BUSY' | 'CLASS_BUSY' | 'TEACHER_UNAVAILABLE' | 'QUOTA_EXCEEDED';
  message: string;
  details?: {
    teacherName?: string;
    className?: string;
    day?: number;
    period?: number;
  };
}
