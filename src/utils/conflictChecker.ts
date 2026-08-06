import type { ScheduleEntry, Teacher, ClassItem, Subject, ConflictError } from '../types/database';

export function checkConflict(
  entry: { day_of_week: number; period_no: number; class_id: string; teacher_id: string; subject_id: string; id?: string },
  existingEntries: ScheduleEntry[],
  teachers: Teacher[],
  classes: ClassItem[],
  subjects: Subject[]
): ConflictError | null {
  // Ignore self if updating an existing entry
  const otherEntries = existingEntries.filter((e) => e.id !== entry.id);

  const teacher = teachers.find((t) => t.id === entry.teacher_id);
  const cls = classes.find((c) => c.id === entry.class_id);

  // 1. Check teacher busy collision (GV dạy 2 lớp cùng slot)
  const teacherCollision = otherEntries.find(
    (e) => e.day_of_week === entry.day_of_week && e.period_no === entry.period_no && e.teacher_id === entry.teacher_id
  );

  if (teacherCollision) {
    const collidedClass = classes.find((c) => c.id === teacherCollision.class_id);
    return {
      type: 'TEACHER_BUSY',
      message: `Giáo viên ${teacher?.name || 'này'} đã có lịch dạy lớp ${collidedClass?.name || ''} vào Thứ ${entry.day_of_week}, Tiết ${entry.period_no}`,
      details: {
        teacherName: teacher?.name,
        className: collidedClass?.name,
        day: entry.day_of_week,
        period: entry.period_no,
      },
    };
  }

  // 2. Check class busy collision (Lớp 2 môn cùng slot)
  const classCollision = otherEntries.find(
    (e) => e.day_of_week === entry.day_of_week && e.period_no === entry.period_no && e.class_id === entry.class_id
  );

  if (classCollision) {
    const collidedSubj = subjects.find((s) => s.id === classCollision.subject_id);
    return {
      type: 'CLASS_BUSY',
      message: `Lớp ${cls?.name || 'này'} đã có môn ${collidedSubj?.name || ''} vào Thứ ${entry.day_of_week}, Tiết ${entry.period_no}`,
      details: {
        className: cls?.name,
        day: entry.day_of_week,
        period: entry.period_no,
      },
    };
  }

  // 3. Check teacher max periods per day
  if (teacher?.max_periods_per_day) {
    const teacherPeriodsToday = otherEntries.filter(
      (e) => e.day_of_week === entry.day_of_week && e.teacher_id === entry.teacher_id
    ).length;

    if (teacherPeriodsToday >= teacher.max_periods_per_day) {
      return {
        type: 'TEACHER_UNAVAILABLE',
        message: `Giáo viên ${teacher.name} đã vượt quá số tiết tối đa trong ngày (${teacher.max_periods_per_day} tiết/ngày)`,
        details: { teacherName: teacher.name, day: entry.day_of_week },
      };
    }
  }

  return null;
}

export function calculateAssignmentProgress(
  assignments: Array<{ id: string; class_id: string; subject_id: string; teacher_id: string; periods_per_week: number }>,
  scheduleEntries: ScheduleEntry[]
) {
  return assignments.map((a) => {
    const placedCount = scheduleEntries.filter(
      (e) => e.class_id === a.class_id && e.subject_id === a.subject_id
    ).length;
    return {
      assignmentId: a.id,
      classId: a.class_id,
      subjectId: a.subject_id,
      teacherId: a.teacher_id,
      required: a.periods_per_week,
      placed: placedCount,
      remaining: Math.max(0, a.periods_per_week - placedCount),
    };
  });
}
