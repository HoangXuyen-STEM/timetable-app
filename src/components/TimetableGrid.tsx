import React, { useState } from 'react';
import type { ScheduleEntry, Teacher, ClassItem, Subject, Assignment } from '../types/database';
import { checkConflict, calculateAssignmentProgress } from '../utils/conflictChecker';
import { Calendar, User, AlertTriangle, Trash2, CheckCircle2, ChevronRight } from 'lucide-react';

interface Props {
  scheduleEntries: ScheduleEntry[];
  teachers: Teacher[];
  classes: ClassItem[];
  subjects: Subject[];
  assignments: Assignment[];
  onAddOrUpdateEntry: (entry: Omit<ScheduleEntry, 'id'>) => void;
  onRemoveEntry: (id: string) => void;
  onClearClassSchedule: (classId: string) => void;
}

const DAYS = [
  { id: 2, label: 'Thứ 2' },
  { id: 3, label: 'Thứ 3' },
  { id: 4, label: 'Thứ 4' },
  { id: 5, label: 'Thứ 5' },
  { id: 6, label: 'Thứ 6' },
  { id: 7, label: 'Thứ 7' },
];

const MORNING_PERIODS = [1, 2, 3, 4, 5];
const AFTERNOON_PERIODS = [6, 7, 8, 9, 10];

export const TimetableGrid: React.FC<Props> = ({
  scheduleEntries,
  teachers,
  classes,
  subjects,
  assignments,
  onAddOrUpdateEntry,
  onRemoveEntry,
  onClearClassSchedule,
}) => {
  const [viewMode, setViewMode] = useState<'class' | 'teacher'>('class');
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(teachers[0]?.id || '');

  // Selected Assignment for click-to-place
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);

  const activeClass = classes.find((c) => c.id === selectedClassId);
  const activeTeacher = teachers.find((t) => t.id === selectedTeacherId);

  // Calculate unassigned progress
  const progressList = calculateAssignmentProgress(assignments, scheduleEntries);
  const classProgress = progressList.filter((p) => p.classId === selectedClassId);

  const handleCellClick = (day: number, period: number) => {
    if (viewMode === 'teacher') return; // Read-only mode or view mode for teacher

    if (!selectedClassId) return;

    // Existing entry in slot
    const existing = scheduleEntries.find(
      (e) => e.day_of_week === day && e.period_no === period && e.class_id === selectedClassId
    );

    if (selectedAssignmentId) {
      const assignment = assignments.find((a) => a.id === selectedAssignmentId);
      if (!assignment) return;

      // Check conflict before adding
      const conflict = checkConflict(
        {
          day_of_week: day,
          period_no: period,
          class_id: selectedClassId,
          teacher_id: assignment.teacher_id,
          subject_id: assignment.subject_id,
          id: existing?.id,
        },
        scheduleEntries,
        teachers,
        classes,
        subjects
      );

      if (conflict) {
        alert(`⚠️ Xung đột lịch!\n\n${conflict.message}`);
        return;
      }

      // Add or update slot
      onAddOrUpdateEntry({
        day_of_week: day,
        period_no: period,
        class_id: selectedClassId,
        subject_id: assignment.subject_id,
        teacher_id: assignment.teacher_id,
      });
    } else if (existing) {
      // Click without selection -> prompt remove
      if (confirm('Bạn có muốn xóa tiết học này khỏi TKB không?')) {
        onRemoveEntry(existing.id);
      }
    }
  };

  const selectedAssignment = assignments.find((a) => a.id === selectedAssignmentId);

  return (
    <div className="space-y-6">
      {/* Top Controller */}
      <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setViewMode('class')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition cursor-pointer ${
              viewMode === 'class' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Xem theo Lớp học
          </button>
          <button
            onClick={() => setViewMode('teacher')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition cursor-pointer ${
              viewMode === 'teacher' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4" />
            Xem theo Giáo viên
          </button>
        </div>

        {/* Filter Selection */}
        <div className="flex items-center gap-3">
          {viewMode === 'class' ? (
            <>
              <label className="text-sm font-semibold text-slate-700">Lớp:</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-slate-800 font-bold focus:ring-2 focus:ring-blue-500"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Khối {c.grade})
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  if (confirm(`Xóa toàn bộ TKB của ${activeClass?.name}?`)) {
                    onClearClassSchedule(selectedClassId);
                  }
                }}
                className="px-3 py-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-xs font-medium flex items-center gap-1 transition"
                title="Xóa trắng TKB lớp này"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Xóa lịch lớp
              </button>
            </>
          ) : (
            <>
              <label className="text-sm font-semibold text-slate-700">Giáo viên:</label>
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-slate-800 font-bold focus:ring-2 focus:ring-blue-500"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.code})
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Grid View (3/4 width) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <span className="font-bold text-slate-800 text-base">
                {viewMode === 'class'
                  ? `Thời khóa biểu - ${activeClass?.name || ''}`
                  : `Lịch dạy tuần - ${activeTeacher?.name || ''} (${activeTeacher?.code})`}
              </span>
              {viewMode === 'class' && selectedAssignment && (
                <div className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium flex items-center gap-1">
                  Đang chọn: <strong>{subjects.find((s) => s.id === selectedAssignment.subject_id)?.name}</strong> (Click vào ô trống trên lịch để đặt)
                </div>
              )}
            </div>

            <table className="w-full border-collapse text-center">
              <thead>
                <tr className="bg-slate-100 text-slate-700 text-xs uppercase font-bold border-b border-slate-200">
                  <th className="py-3 px-2 w-20 border-r border-slate-200">Tiết / Buổi</th>
                  {DAYS.map((d) => (
                    <th key={d.id} className="py-3 px-2 border-r border-slate-200 last:border-r-0">
                      {d.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {/* Morning Session */}
                <tr className="bg-amber-50/50">
                  <td colSpan={7} className="py-1 px-3 text-left font-bold text-amber-800 uppercase tracking-wider text-[10px]">
                    ☀️ Buổi Sáng (Tiết 1 - 5)
                  </td>
                </tr>
                {MORNING_PERIODS.map((period) => (
                  <tr key={`morning-${period}`} className="hover:bg-slate-50/80">
                    <td className="py-3 px-2 font-bold text-slate-600 bg-slate-50 border-r border-slate-200">
                      Tiết {period}
                    </td>
                    {DAYS.map((day) => {
                      const entry = scheduleEntries.find((e) =>
                        viewMode === 'class'
                          ? e.day_of_week === day.id && e.period_no === period && e.class_id === selectedClassId
                          : e.day_of_week === day.id && e.period_no === period && e.teacher_id === selectedTeacherId
                      );

                      const subj = subjects.find((s) => s.id === entry?.subject_id);
                      const teacher = teachers.find((t) => t.id === entry?.teacher_id);
                      const cls = classes.find((c) => c.id === entry?.class_id);

                      // Conflict status
                      const conflict = entry
                        ? checkConflict(entry, scheduleEntries, teachers, classes, subjects)
                        : null;

                      return (
                        <td
                          key={`cell-${day.id}-${period}`}
                          onClick={() => handleCellClick(day.id, period)}
                          className={`py-2 px-1 border-r border-slate-200 last:border-r-0 h-16 transition cursor-pointer align-top relative ${
                            selectedAssignmentId && viewMode === 'class'
                              ? 'hover:bg-blue-50/80 hover:border-blue-300'
                              : ''
                          } ${conflict ? 'bg-red-50 ring-2 ring-red-400 inset-0' : ''}`}
                        >
                          {entry ? (
                            <div
                              className="h-full rounded-lg p-1.5 text-white flex flex-col justify-between shadow-xs transition transform hover:scale-[1.02]"
                              style={{ backgroundColor: subj?.color || '#3b82f6' }}
                            >
                              <div className="font-bold text-xs truncate">{subj?.name}</div>
                              <div className="text-[10px] opacity-90 truncate flex items-center justify-between mt-1">
                                {viewMode === 'class' ? (
                                  <span>{teacher?.code}</span>
                                ) : (
                                  <span className="bg-black/20 px-1 rounded">{cls?.name}</span>
                                )}
                              </div>
                              {conflict && (
                                <div className="absolute top-1 right-1 text-red-600 bg-white rounded-full p-0.5 shadow-xs" title={conflict.message}>
                                  <AlertTriangle className="w-3 h-3" />
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-300 text-[10px] block pt-4">+ Phân công</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Afternoon Session */}
                <tr className="bg-indigo-50/50">
                  <td colSpan={7} className="py-1 px-3 text-left font-bold text-indigo-800 uppercase tracking-wider text-[10px]">
                    🌙 Buổi Chiều (Tiết 6 - 10)
                  </td>
                </tr>
                {AFTERNOON_PERIODS.map((period) => (
                  <tr key={`afternoon-${period}`} className="hover:bg-slate-50/80">
                    <td className="py-3 px-2 font-bold text-slate-600 bg-slate-50 border-r border-slate-200">
                      Tiết {period}
                    </td>
                    {DAYS.map((day) => {
                      const entry = scheduleEntries.find((e) =>
                        viewMode === 'class'
                          ? e.day_of_week === day.id && e.period_no === period && e.class_id === selectedClassId
                          : e.day_of_week === day.id && e.period_no === period && e.teacher_id === selectedTeacherId
                      );

                      const subj = subjects.find((s) => s.id === entry?.subject_id);
                      const teacher = teachers.find((t) => t.id === entry?.teacher_id);
                      const cls = classes.find((c) => c.id === entry?.class_id);

                      const conflict = entry
                        ? checkConflict(entry, scheduleEntries, teachers, classes, subjects)
                        : null;

                      return (
                        <td
                          key={`cell-${day.id}-${period}`}
                          onClick={() => handleCellClick(day.id, period)}
                          className={`py-2 px-1 border-r border-slate-200 last:border-r-0 h-16 transition cursor-pointer align-top relative ${
                            selectedAssignmentId && viewMode === 'class'
                              ? 'hover:bg-blue-50/80 hover:border-blue-300'
                              : ''
                          } ${conflict ? 'bg-red-50 ring-2 ring-red-400' : ''}`}
                        >
                          {entry ? (
                            <div
                              className="h-full rounded-lg p-1.5 text-white flex flex-col justify-between shadow-xs transition transform hover:scale-[1.02]"
                              style={{ backgroundColor: subj?.color || '#3b82f6' }}
                            >
                              <div className="font-bold text-xs truncate">{subj?.name}</div>
                              <div className="text-[10px] opacity-90 truncate flex items-center justify-between mt-1">
                                {viewMode === 'class' ? (
                                  <span>{teacher?.code}</span>
                                ) : (
                                  <span className="bg-black/20 px-1 rounded">{cls?.name}</span>
                                )}
                              </div>
                              {conflict && (
                                <div className="absolute top-1 right-1 text-red-600 bg-white rounded-full p-0.5 shadow-xs" title={conflict.message}>
                                  <AlertTriangle className="w-3 h-3" />
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-300 text-[10px] block pt-4">+ Phân công</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side Panel: Unassigned Subject Cards (1/4 width) */}
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <h4 className="font-bold text-slate-800 text-sm mb-1 flex items-center justify-between">
              <span>Danh sách tiết cần xếp</span>
              <span className="text-xs text-slate-500">{activeClass?.name}</span>
            </h4>
            <p className="text-xs text-slate-500 mb-4">Click chọn môn bên dưới, sau đó click vào ô trống trong TKB để xếp tiết</p>

            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {classProgress.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">Chưa có phân công môn cho lớp này</p>
              ) : (
                classProgress.map((p) => {
                  const subj = subjects.find((s) => s.id === p.subjectId);
                  const teacher = teachers.find((t) => t.id === p.teacherId);
                  const isSelected = selectedAssignmentId === p.assignmentId;
                  const isCompleted = p.remaining === 0;

                  return (
                    <div
                      key={p.assignmentId}
                      onClick={() => {
                        if (isSelected) {
                          setSelectedAssignmentId(null);
                        } else {
                          setSelectedAssignmentId(p.assignmentId);
                        }
                      }}
                      className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-500/20'
                          : isCompleted
                          ? 'border-emerald-200 bg-emerald-50/50 opacity-75'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: subj?.color || '#3b82f6' }}
                        />
                        <div>
                          <div className="font-bold text-xs text-slate-800">{subj?.name}</div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1">
                            <span>GV: <strong>{teacher?.code}</strong></span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isCompleted ? (
                          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đủ ({p.placed}/{p.required})
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                            Còn {p.remaining}/{p.required}
                          </span>
                        )}
                        <ChevronRight className={`w-4 h-4 text-slate-400 transition transform ${isSelected ? 'rotate-90' : ''}`} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
