import React, { useState } from 'react';
import type { Assignment, ClassItem, Subject, Teacher } from '../types/database';
import { CalendarCheck, Plus, Trash2 } from 'lucide-react';

interface Props {
  assignments: Assignment[];
  classes: ClassItem[];
  subjects: Subject[];
  teachers: Teacher[];
  onAdd: (assignment: Omit<Assignment, 'id'>) => void;
  onDelete: (id: string) => void;
}

export const AssignmentTab: React.FC<Props> = ({
  assignments,
  classes,
  subjects,
  teachers,
  onAdd,
  onDelete,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    class_id: selectedClassId,
    subject_id: '',
    teacher_id: '',
    periods_per_week: 2,
  });

  const selectedClassAssignments = assignments.filter((a) => a.class_id === selectedClassId);
  const totalPeriodsForClass = selectedClassAssignments.reduce((sum, a) => sum + a.periods_per_week, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.class_id || !formData.subject_id || !formData.teacher_id) return;

    onAdd(formData);
    setFormData({ ...formData, subject_id: '', teacher_id: '', periods_per_week: 2 });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-xs border border-slate-200">
        <div>
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-indigo-600" />
            Phân công giảng dạy
          </h3>
          <p className="text-sm text-slate-500">Phân công môn học + số tiết/tuần + GV giảng dạy cho từng lớp</p>
        </div>
        <button
          onClick={() => {
            setFormData({ ...formData, class_id: selectedClassId });
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Thêm Phân công
        </button>
      </div>

      {/* Select class filter */}
      <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200">
        <label className="font-semibold text-slate-700">Chọn lớp để phân công:</label>
        <select
          value={selectedClassId}
          onChange={(e) => setSelectedClassId(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-slate-800 font-bold focus:ring-2 focus:ring-indigo-500"
        >
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} (Khối {c.grade})
            </option>
          ))}
        </select>
        <div className="ml-auto text-sm bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg font-medium">
          Tổng số tiết/tuần: <strong>{totalPeriodsForClass}</strong> tiết
        </div>
      </div>

      {/* Assignment Table for selected class */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold border-b border-slate-200">
              <th className="py-3 px-4">Môn học</th>
              <th className="py-3 px-4">Giáo viên đảm nhận</th>
              <th className="py-3 px-4 text-center">Số tiết / tuần</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {selectedClassAssignments.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-slate-400">
                  Lớp này chưa được phân công môn học nào. Bấm "Thêm Phân công" để bắt đầu.
                </td>
              </tr>
            ) : (
              selectedClassAssignments.map((a) => {
                const subj = subjects.find((s) => s.id === a.subject_id);
                const teacher = teachers.find((t) => t.id === a.teacher_id);
                return (
                  <tr key={a.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: subj?.color || '#64748b' }}
                        />
                        <span className="font-semibold text-slate-800">{subj?.name || 'Unknown'}</span>
                        <span className="text-xs text-slate-400">({subj?.code})</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-6 h-6 rounded-full text-white text-xs flex items-center justify-center font-bold"
                          style={{ backgroundColor: teacher?.color || '#3b82f6' }}
                        >
                          {teacher?.code}
                        </span>
                        <span className="text-slate-700 font-medium">{teacher?.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-800">
                      {a.periods_per_week} tiết
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onDelete(a.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        title="Xóa phân công"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Thêm Phân công môn học</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Môn học</label>
                <select
                  required
                  value={formData.subject_id}
                  onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Chọn Môn --</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Giáo viên phụ trách</label>
                <select
                  required
                  value={formData.teacher_id}
                  onChange={(e) => setFormData({ ...formData, teacher_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Chọn Giáo viên --</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Số tiết trong tuần</label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={formData.periods_per_week}
                  onChange={(e) => setFormData({ ...formData, periods_per_week: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium shadow-xs"
                >
                  Lưu Phân công
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
