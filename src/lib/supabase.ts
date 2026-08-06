import { createClient } from '@supabase/supabase-js';
import type { Teacher, ClassItem, Subject } from '../types/database';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const STORAGE_KEYS = {
  TEACHERS: 'timetable_teachers',
  CLASSES: 'timetable_classes',
  SUBJECTS: 'timetable_subjects',
  ASSIGNMENTS: 'timetable_assignments',
  SCHEDULE: 'timetable_schedule',
};

// Initial Sample Data for Elementary School (30 Teachers, 15 Classes: 3 classes per grade 1-5)
export const INITIAL_SAMPLE_TEACHERS: Teacher[] = Array.from({ length: 30 }, (_, i) => ({
  id: `t-${i + 1}`,
  name: i === 0 ? 'Nguyễn Văn Minh (Hiệu Trưởng)' : i < 15 ? `GV Chủ nhiệm ${Math.floor(i / 3) + 1}${String.fromCharCode(65 + (i % 3))}` : `Giáo viên ${i + 1}`,
  code: `GV${String(i + 1).padStart(2, '0')}`,
  color: [
    '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981',
    '#06b6d4', '#0284c7', '#6366f1', '#8b5cf6', '#d946ef'
  ][i % 10],
  max_periods_per_day: 5,
}));

export const INITIAL_SAMPLE_CLASSES: ClassItem[] = [
  { id: 'c-1a', name: 'Lớp 1A', grade: 1, main_teacher_id: 't-1' },
  { id: 'c-1b', name: 'Lớp 1B', grade: 1, main_teacher_id: 't-2' },
  { id: 'c-1c', name: 'Lớp 1C', grade: 1, main_teacher_id: 't-3' },
  { id: 'c-2a', name: 'Lớp 2A', grade: 2, main_teacher_id: 't-4' },
  { id: 'c-2b', name: 'Lớp 2B', grade: 2, main_teacher_id: 't-5' },
  { id: 'c-2c', name: 'Lớp 2C', grade: 2, main_teacher_id: 't-6' },
  { id: 'c-3a', name: 'Lớp 3A', grade: 3, main_teacher_id: 't-7' },
  { id: 'c-3b', name: 'Lớp 3B', grade: 3, main_teacher_id: 't-8' },
  { id: 'c-3c', name: 'Lớp 3C', grade: 3, main_teacher_id: 't-9' },
  { id: 'c-4a', name: 'Lớp 4A', grade: 4, main_teacher_id: 't-10' },
  { id: 'c-4b', name: 'Lớp 4B', grade: 4, main_teacher_id: 't-11' },
  { id: 'c-4c', name: 'Lớp 4C', grade: 4, main_teacher_id: 't-12' },
  { id: 'c-5a', name: 'Lớp 5A', grade: 5, main_teacher_id: 't-13' },
  { id: 'c-5b', name: 'Lớp 5B', grade: 5, main_teacher_id: 't-14' },
  { id: 'c-5c', name: 'Lớp 5C', grade: 5, main_teacher_id: 't-15' },
];

export const INITIAL_SAMPLE_SUBJECTS: Subject[] = [
  { id: 's-toan', name: 'Toán', code: 'TOAN', color: '#3b82f6', requires_special_room: false },
  { id: 's-tv', name: 'Tiếng Việt', code: 'TV', color: '#10b981', requires_special_room: false },
  { id: 's-ta', name: 'Tiếng Anh', code: 'TA', color: '#8b5cf6', requires_special_room: false },
  { id: 's-tnxh', name: 'Tự nhiên & Xã hội', code: 'TNXH', color: '#f59e0b', requires_special_room: false },
  { id: 's-amnhac', name: 'Âm nhạc', code: 'AN', color: '#ec4899', requires_special_room: true },
  { id: 's-mythuat', name: 'Mỹ thuật', code: 'MT', color: '#f97316', requires_special_room: true },
  { id: 's-theduc', name: 'Thể dục', code: 'TD', color: '#06b6d4', requires_special_room: true },
  { id: 's-tin', name: 'Tin học', code: 'TIN', color: '#6366f1', requires_special_room: true },
  { id: 's-daoduc', name: 'Đạo đức', code: 'DD', color: '#14b8a6', requires_special_room: false },
  { id: 's-hdktdn', name: 'HĐ Trải nghiệm', code: 'HDTN', color: '#a855f7', requires_special_room: false },
];

export function getLocalData<T>(key: string, defaultVal: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultVal;
  } catch {
    return defaultVal;
  }
}

export function setLocalData<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}
