import React, { useState } from 'react';
import type { Subject } from '../types/database';
import { BookOpen, Plus, Trash2, Edit2 } from 'lucide-react';

interface Props {
  subjects: Subject[];
  onAdd: (subject: Omit<Subject, 'id'>) => void;
  onUpdate: (id: string, subject: Partial<Subject>) => void;
  onDelete: (id: string) => void;
}

export const SubjectTab: React.FC<Props> = ({ subjects, onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    color: '#8b5cf6',
    requires_special_room: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingSubject) {
      onUpdate(editingSubject.id, formData);
    } else {
      const code = formData.code.trim() || formData.name.substring(0, 4).toUpperCase();
      onAdd({ ...formData, code });
    }

    setFormData({ name: '', code: '', color: '#8b5cf6', requires_special_room: false });
    setEditingSubject(null);
    setIsModalOpen(false);
  };

  const handleEdit = (s: Subject) => {
    setEditingSubject(s);
    setFormData({
      name: s.name,
      code: s.code,
      color: s.color || '#8b5cf6',
      requires_special_room: s.requires_special_room || false,
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-xs border border-slate-200">
        <div>
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-600" />
            Danh sách Môn học ({subjects.length})
          </h3>
          <p className="text-sm text-slate-500">Các môn học trong chương trình tiểu học & màu nhận diện trên TKB</p>
        </div>
        <button
          onClick={() => {
            setEditingSubject(null);
            setFormData({ name: '', code: '', color: '#8b5cf6', requires_special_room: false });
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Thêm Môn học
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((s) => (
          <div
            key={s.id}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-xs"
                style={{ backgroundColor: s.color }}
              >
                {s.code}
              </div>
              <div>
                <h4 className="font-semibold text-slate-800">{s.name}</h4>
                <div className="text-xs text-slate-500">
                  Mã: <strong className="text-slate-700">{s.code}</strong>
                  {s.requires_special_room && <span className="ml-2 text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded font-medium">Phòng bộ môn</span>}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleEdit(s)}
                className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg"
                title="Sửa"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(s.id)}
                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                title="Xóa"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">
              {editingSubject ? 'Sửa Môn học' : 'Thêm Môn học mới'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tên môn học *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Toán"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mã viết tắt</label>
                <input
                  type="text"
                  placeholder="TOAN"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Màu thẻ trên TKB</label>
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-10 h-10 rounded-lg border-0 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="special_room"
                  checked={formData.requires_special_room}
                  onChange={(e) => setFormData({ ...formData, requires_special_room: e.target.checked })}
                  className="rounded border-slate-300 text-purple-600 focus:ring-purple-500 w-4 h-4"
                />
                <label htmlFor="special_room" className="text-sm font-medium text-slate-700">
                  Cần phòng chức năng (Tin học, Âm nhạc, Mỹ thuật...)
                </label>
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
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium shadow-xs"
                >
                  {editingSubject ? 'Cập nhật' : 'Thêm mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
