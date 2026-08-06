import React, { useState } from 'react';
import type { ClassItem, Teacher } from '../types/database';
import { School, Plus, Trash2, Edit2 } from 'lucide-react';

interface Props {
  classes: ClassItem[];
  teachers: Teacher[];
  onAdd: (cls: Omit<ClassItem, 'id'>) => void;
  onUpdate: (id: string, cls: Partial<ClassItem>) => void;
  onDelete: (id: string) => void;
}

export const ClassTab: React.FC<Props> = ({ classes, teachers, onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    grade: 1,
    main_teacher_id: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingClass) {
      onUpdate(editingClass.id, formData);
    } else {
      onAdd(formData);
    }

    setFormData({ name: '', grade: 1, main_teacher_id: '' });
    setEditingClass(null);
    setIsModalOpen(false);
  };

  const handleEdit = (c: ClassItem) => {
    setEditingClass(c);
    setFormData({
      name: c.name,
      grade: c.grade,
      main_teacher_id: c.main_teacher_id || '',
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-xs border border-slate-200">
        <div>
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <School className="w-5 h-5 text-emerald-600" />
            Danh sách Lớp học ({classes.length})
          </h3>
          <p className="text-sm text-slate-500">Quản lý 15 lớp tiểu học (Khối 1 đến Khối 5) & GV Chủ nhiệm</p>
        </div>
        <button
          onClick={() => {
            setEditingClass(null);
            setFormData({ name: '', grade: 1, main_teacher_id: '' });
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Thêm Lớp học
        </button>
      </div>

      {/* Grid by grade */}
      <div className="space-y-6">
        {[1, 2, 3, 4, 5].map((grade) => {
          const gradeClasses = classes.filter((c) => c.grade === grade);
          return (
            <div key={grade} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <h4 className="font-bold text-slate-700 mb-3 border-b border-slate-100 pb-2">
                Khối {grade} ({gradeClasses.length} lớp)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {gradeClasses.map((c) => {
                  const mainTeacher = teachers.find((t) => t.id === c.main_teacher_id);
                  return (
                    <div
                      key={c.id}
                      className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-bold text-slate-800 text-base">{c.name}</span>
                        <div className="text-xs text-slate-500 mt-0.5">
                          GVCN: <strong className="text-slate-700">{mainTeacher ? mainTeacher.name : 'Chưa phân công'}</strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(c)}
                          className="p-1 text-slate-400 hover:text-emerald-600 rounded-md"
                          title="Sửa"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(c.id)}
                          className="p-1 text-slate-400 hover:text-red-600 rounded-md"
                          title="Xóa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">
              {editingClass ? 'Sửa Lớp học' : 'Thêm Lớp học mới'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tên lớp *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Lớp 1A"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Khối lớp (1 - 5)</label>
                <select
                  value={formData.grade}
                  onChange={(e) => setFormData({ ...formData, grade: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {[1, 2, 3, 4, 5].map((g) => (
                    <option key={g} value={g}>Khối {g}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Giáo viên Chủ nhiệm</label>
                <select
                  value={formData.main_teacher_id}
                  onChange={(e) => setFormData({ ...formData, main_teacher_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="">-- Chưa chọn --</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.code})</option>
                  ))}
                </select>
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
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium shadow-xs"
                >
                  {editingClass ? 'Cập nhật' : 'Thêm mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
