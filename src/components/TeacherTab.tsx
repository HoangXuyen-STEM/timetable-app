import React, { useState } from 'react';
import type { Teacher } from '../types/database';
import { Plus, Trash2, Edit2, User, UserCheck } from 'lucide-react';

interface Props {
  teachers: Teacher[];
  onAdd: (teacher: Omit<Teacher, 'id'>) => void;
  onUpdate: (id: string, teacher: Partial<Teacher>) => void;
  onDelete: (id: string) => void;
}

export const TeacherTab: React.FC<Props> = ({ teachers, onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    color: '#3b82f6',
    max_periods_per_day: 5,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingTeacher) {
      onUpdate(editingTeacher.id, formData);
    } else {
      const code = formData.code.trim() || `GV${String(teachers.length + 1).padStart(2, '0')}`;
      onAdd({ ...formData, code });
    }

    setFormData({ name: '', code: '', color: '#3b82f6', max_periods_per_day: 5 });
    setEditingTeacher(null);
    setIsModalOpen(false);
  };

  const handleEdit = (t: Teacher) => {
    setEditingTeacher(t);
    setFormData({
      name: t.name,
      code: t.code,
      color: t.color || '#3b82f6',
      max_periods_per_day: t.max_periods_per_day || 5,
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-xs border border-slate-200">
        <div>
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Danh sách Giáo viên ({teachers.length})
          </h3>
          <p className="text-sm text-slate-500">Quản lý thông tin giáo viên, mã định danh và màu đại diện trên TKB</p>
        </div>
        <button
          onClick={() => {
            setEditingTeacher(null);
            setFormData({ name: '', code: `GV${String(teachers.length + 1).padStart(2, '0')}`, color: '#3b82f6', max_periods_per_day: 5 });
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Thêm Giáo viên
        </button>
      </div>

      {/* Grid list of teachers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teachers.map((t) => (
          <div
            key={t.id}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-xs"
                style={{ backgroundColor: t.color }}
              >
                {t.code}
              </div>
              <div>
                <h4 className="font-semibold text-slate-800">{t.name}</h4>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>Mã: <strong className="text-slate-700">{t.code}</strong></span>
                  <span>•</span>
                  <span>Tối đa {t.max_periods_per_day} tiết/ngày</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleEdit(t)}
                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                title="Sửa"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(t.id)}
                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Xóa"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-150">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-blue-600" />
              {editingTeacher ? 'Sửa thông tin Giáo viên' : 'Thêm Giáo viên mới'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Họ và tên *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Cô Nguyễn Thị Hoa"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mã Giáo viên</label>
                  <input
                    type="text"
                    placeholder="GV01"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Số tiết/ngày tối đa</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={formData.max_periods_per_day}
                    onChange={(e) => setFormData({ ...formData, max_periods_per_day: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Màu hiển thị trên TKB</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-10 h-10 rounded-lg border-0 cursor-pointer"
                  />
                  <span className="text-xs text-slate-500">Dùng để nhận diện GV nhanh khi xếp TKB</span>
                </div>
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
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-xs"
                >
                  {editingTeacher ? 'Cập nhật' : 'Thêm mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
