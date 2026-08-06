import { useState, useEffect, useCallback } from 'react';
import type { Teacher, ClassItem, Subject, Assignment, ScheduleEntry } from '../types/database';
import {
  supabase,
  isSupabaseConfigured,
  STORAGE_KEYS,
  INITIAL_SAMPLE_TEACHERS,
  INITIAL_SAMPLE_CLASSES,
  INITIAL_SAMPLE_SUBJECTS,
  getLocalData,
  setLocalData,
} from '../lib/supabase';

export function useTimetableData() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [scheduleEntries, setScheduleEntries] = useState<ScheduleEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Initialize Sample Assignments if empty
  const initializeSampleAssignments = useCallback((clsList: ClassItem[], subjList: Subject[], tList: Teacher[]) => {
    const sampleAssignments: Assignment[] = [];
    clsList.forEach((c) => {
      subjList.forEach((s) => {
        // Simple assignment rules for elementary
        let periods = 2;
        if (s.code === 'TOAN' || s.code === 'TV') periods = 4;
        if (s.code === 'TA') periods = 3;

        // Assign main teacher if available, else pick teacher by index
        const assignedTeacher = tList.find((t) => t.id === c.main_teacher_id) || tList[0];
        sampleAssignments.push({
          id: `asg-${c.id}-${s.id}`,
          class_id: c.id,
          subject_id: s.id,
          teacher_id: assignedTeacher.id,
          periods_per_week: periods,
        });
      });
    });
    return sampleAssignments;
  }, []);

  // Fetch initial data
  const fetchData = useCallback(async () => {
    setLoading(true);
    if (isSupabaseConfigured && supabase) {
      try {
        const [
          { data: tData },
          { data: cData },
          { data: sData },
          { data: aData },
          { data: seData },
        ] = await Promise.all([
          supabase.from('teachers').select('*'),
          supabase.from('classes').select('*'),
          supabase.from('subjects').select('*'),
          supabase.from('assignments').select('*'),
          supabase.from('schedule_entries').select('*'),
        ]);

        if (tData) setTeachers(tData);
        if (cData) setClasses(cData);
        if (sData) setSubjects(sData);
        if (aData) setAssignments(aData);
        if (seData) setScheduleEntries(seData);
      } catch (err) {
        console.error('Failed to fetch from Supabase:', err);
      }
    } else {
      // LocalStorage Mode
      const t = getLocalData(STORAGE_KEYS.TEACHERS, INITIAL_SAMPLE_TEACHERS);
      const c = getLocalData(STORAGE_KEYS.CLASSES, INITIAL_SAMPLE_CLASSES);
      const s = getLocalData(STORAGE_KEYS.SUBJECTS, INITIAL_SAMPLE_SUBJECTS);

      const defaultAssignments = initializeSampleAssignments(c, s, t);
      const a = getLocalData(STORAGE_KEYS.ASSIGNMENTS, defaultAssignments);
      const se = getLocalData(STORAGE_KEYS.SCHEDULE, []);

      setTeachers(t);
      setClasses(c);
      setSubjects(s);
      setAssignments(a);
      setScheduleEntries(se);
    }
    setLoading(false);
  }, [initializeSampleAssignments]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Realtime Subscription
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      const client = supabase;
      const channel = client
        .channel('public:schedule_entries')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'schedule_entries' },
          (payload) => {
            if (payload.eventType === 'INSERT') {
              const newEntry = payload.new as ScheduleEntry;
              setScheduleEntries((prev) => [...prev.filter((e) => e.id !== newEntry.id), newEntry]);
            } else if (payload.eventType === 'UPDATE') {
              const updatedEntry = payload.new as ScheduleEntry;
              setScheduleEntries((prev) =>
                prev.map((e) => (e.id === updatedEntry.id ? updatedEntry : e))
              );
            } else if (payload.eventType === 'DELETE') {
              const deletedId = payload.old.id;
              setScheduleEntries((prev) => prev.filter((e) => e.id !== deletedId));
            }
          }
        )
        .subscribe();

      return () => {
        client.removeChannel(channel);
      };
    } else {
      // BroadcastChannel fallback for multi-tab sync in local demo mode
      const bc = new BroadcastChannel('timetable_sync_channel');
      bc.onmessage = (event) => {
        if (event.data === 'SYNC_SCHEDULE') {
          const se = getLocalData(STORAGE_KEYS.SCHEDULE, []);
          setScheduleEntries(se);
        }
      };
      return () => bc.close();
    }
  }, []);

  // Handlers
  const addOrUpdateScheduleEntry = async (entry: Omit<ScheduleEntry, 'id'>) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('schedule_entries')
        .upsert(entry, { onConflict: 'day_of_week,period_no,class_id' })
        .select()
        .single();

      if (error) {
        alert(`Lỗi lưu DB: ${error.message}`);
      } else if (data) {
        setScheduleEntries((prev) => [...prev.filter((e) => e.id !== data.id), data]);
      }
    } else {
      // LocalStorage Mode
      const existingIndex = scheduleEntries.findIndex(
        (e) => e.day_of_week === entry.day_of_week && e.period_no === entry.period_no && e.class_id === entry.class_id
      );

      let updated: ScheduleEntry[];
      if (existingIndex >= 0) {
        updated = [...scheduleEntries];
        updated[existingIndex] = { ...updated[existingIndex], ...entry };
      } else {
        const newEntry: ScheduleEntry = {
          ...entry,
          id: `se-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        };
        updated = [...scheduleEntries, newEntry];
      }

      setScheduleEntries(updated);
      setLocalData(STORAGE_KEYS.SCHEDULE, updated);

      // Broadcast to other tabs
      try {
        const bc = new BroadcastChannel('timetable_sync_channel');
        bc.postMessage('SYNC_SCHEDULE');
        bc.close();
      } catch {}
    }
  };

  const removeScheduleEntry = async (id: string) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('schedule_entries').delete().eq('id', id);
      if (error) alert(`Lỗi xóa DB: ${error.message}`);
      else setScheduleEntries((prev) => prev.filter((e) => e.id !== id));
    } else {
      const updated = scheduleEntries.filter((e) => e.id !== id);
      setScheduleEntries(updated);
      setLocalData(STORAGE_KEYS.SCHEDULE, updated);

      try {
        const bc = new BroadcastChannel('timetable_sync_channel');
        bc.postMessage('SYNC_SCHEDULE');
        bc.close();
      } catch {}
    }
  };

  const clearClassSchedule = async (classId: string) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('schedule_entries').delete().eq('class_id', classId);
      setScheduleEntries((prev) => prev.filter((e) => e.class_id !== classId));
    } else {
      const updated = scheduleEntries.filter((e) => e.class_id !== classId);
      setScheduleEntries(updated);
      setLocalData(STORAGE_KEYS.SCHEDULE, updated);

      try {
        const bc = new BroadcastChannel('timetable_sync_channel');
        bc.postMessage('SYNC_SCHEDULE');
        bc.close();
      } catch {}
    }
  };

  // CRUD Handlers for Data Manager
  const addTeacher = (t: Omit<Teacher, 'id'>) => {
    const newT = { ...t, id: `t-${Date.now()}` };
    const updated = [...teachers, newT];
    setTeachers(updated);
    if (!isSupabaseConfigured) setLocalData(STORAGE_KEYS.TEACHERS, updated);
  };

  const updateTeacher = (id: string, t: Partial<Teacher>) => {
    const updated = teachers.map((item) => (item.id === id ? { ...item, ...t } : item));
    setTeachers(updated);
    if (!isSupabaseConfigured) setLocalData(STORAGE_KEYS.TEACHERS, updated);
  };

  const deleteTeacher = (id: string) => {
    const updated = teachers.filter((item) => item.id !== id);
    setTeachers(updated);
    if (!isSupabaseConfigured) setLocalData(STORAGE_KEYS.TEACHERS, updated);
  };

  const addClass = (c: Omit<ClassItem, 'id'>) => {
    const newC = { ...c, id: `c-${Date.now()}` };
    const updated = [...classes, newC];
    setClasses(updated);
    if (!isSupabaseConfigured) setLocalData(STORAGE_KEYS.CLASSES, updated);
  };

  const updateClass = (id: string, c: Partial<ClassItem>) => {
    const updated = classes.map((item) => (item.id === id ? { ...item, ...c } : item));
    setClasses(updated);
    if (!isSupabaseConfigured) setLocalData(STORAGE_KEYS.CLASSES, updated);
  };

  const deleteClass = (id: string) => {
    const updated = classes.filter((item) => item.id !== id);
    setClasses(updated);
    if (!isSupabaseConfigured) setLocalData(STORAGE_KEYS.CLASSES, updated);
  };

  const addSubject = (s: Omit<Subject, 'id'>) => {
    const newS = { ...s, id: `s-${Date.now()}` };
    const updated = [...subjects, newS];
    setSubjects(updated);
    if (!isSupabaseConfigured) setLocalData(STORAGE_KEYS.SUBJECTS, updated);
  };

  const updateSubject = (id: string, s: Partial<Subject>) => {
    const updated = subjects.map((item) => (item.id === id ? { ...item, ...s } : item));
    setSubjects(updated);
    if (!isSupabaseConfigured) setLocalData(STORAGE_KEYS.SUBJECTS, updated);
  };

  const deleteSubject = (id: string) => {
    const updated = subjects.filter((item) => item.id !== id);
    setSubjects(updated);
    if (!isSupabaseConfigured) setLocalData(STORAGE_KEYS.SUBJECTS, updated);
  };

  const addAssignment = (a: Omit<Assignment, 'id'>) => {
    const newA = { ...a, id: `asg-${Date.now()}` };
    const updated = [...assignments, newA];
    setAssignments(updated);
    if (!isSupabaseConfigured) setLocalData(STORAGE_KEYS.ASSIGNMENTS, updated);
  };

  const deleteAssignment = (id: string) => {
    const updated = assignments.filter((item) => item.id !== id);
    setAssignments(updated);
    if (!isSupabaseConfigured) setLocalData(STORAGE_KEYS.ASSIGNMENTS, updated);
  };

  return {
    loading,
    teachers,
    classes,
    subjects,
    assignments,
    scheduleEntries,
    addOrUpdateScheduleEntry,
    removeScheduleEntry,
    clearClassSchedule,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    addClass,
    updateClass,
    deleteClass,
    addSubject,
    updateSubject,
    deleteSubject,
    addAssignment,
    deleteAssignment,
  };
}
