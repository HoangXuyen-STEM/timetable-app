import { useState } from 'react';
import { useTimetableData } from './hooks/useTimetableData';
import { DataManager } from './components/DataManager';
import { TimetableGrid } from './components/TimetableGrid';
import { exportClassTimetablesToExcel, exportTeacherTimetablesToExcel, exportElementToPDF } from './utils/exporter';
import { isSupabaseConfigured } from './lib/supabase';
import { Calendar, Database, Download, FileSpreadsheet, FileText, Wifi, School } from 'lucide-react';

export default function App() {
  const {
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
  } = useTimetableData();

  const [activeNav, setActiveNav] = useState<'grid' | 'data'>('grid');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-semibold text-slate-600">Đang tải dữ liệu thời khóa biểu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased">
      {/* Top Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs font-bold">
              <School className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight flex items-center gap-2">
                Trường Tiểu Học — Quản Lý Thời Khóa Biểu
              </h1>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>30 Giáo viên</span>
                <span>•</span>
                <span>15 Lớp học</span>
                <span>•</span>
                <span>Phiên bản 1.0 (Miễn phí)</span>
              </div>
            </div>
          </div>

          {/* Realtime Status & Export buttons */}
          <div className="flex items-center gap-3">
            <div
              className={`hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium ${
                isSupabaseConfigured
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              }`}
            >
              <Wifi className="w-3.5 h-3.5 animate-pulse" />
              <span>{isSupabaseConfigured ? 'Realtime Connected' : 'Local Demo Mode'}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => exportClassTimetablesToExcel(classes, teachers, subjects, scheduleEntries)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition cursor-pointer"
                title="Xuất TKB 15 lớp ra Excel"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Xuất Excel Lớp</span>
              </button>

              <button
                onClick={() => exportTeacherTimetablesToExcel(teachers, classes, subjects, scheduleEntries)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition cursor-pointer"
                title="Xuất lịch dạy 30 GV ra Excel"
              >
                <Download className="w-4 h-4 text-blue-400" />
                <span>Xuất Excel GV</span>
              </button>

              <button
                onClick={() => exportElementToPDF('timetable-print-area', 'ThoiKhoaBieu_TieuHoc')}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                title="In TKB ra file PDF"
              >
                <FileText className="w-4 h-4" />
                <span>In PDF</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full space-y-6">
        {/* Navigation Tabs */}
        <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveNav('grid')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition cursor-pointer ${
                activeNav === 'grid'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Xếp Thời Khóa Biểu</span>
            </button>
            <button
              onClick={() => setActiveNav('data')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition cursor-pointer ${
                activeNav === 'data'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Quản Lý Dữ Liệu</span>
            </button>
          </div>

          <div className="text-xs text-slate-500 font-medium hidden md:block">
            {scheduleEntries.length} tiết đã xếp / Tổng {assignments.reduce((sum, a) => sum + a.periods_per_week, 0)} tiết cần phân công
          </div>
        </div>

        {/* Content Section */}
        <div id="timetable-print-area">
          {activeNav === 'grid' && (
            <TimetableGrid
              scheduleEntries={scheduleEntries}
              teachers={teachers}
              classes={classes}
              subjects={subjects}
              assignments={assignments}
              onAddOrUpdateEntry={addOrUpdateScheduleEntry}
              onRemoveEntry={removeScheduleEntry}
              onClearClassSchedule={clearClassSchedule}
            />
          )}

          {activeNav === 'data' && (
            <DataManager
              teachers={teachers}
              classes={classes}
              subjects={subjects}
              assignments={assignments}
              onAddTeacher={addTeacher}
              onUpdateTeacher={updateTeacher}
              onDeleteTeacher={deleteTeacher}
              onAddClass={addClass}
              onUpdateClass={updateClass}
              onDeleteClass={deleteClass}
              onAddSubject={addSubject}
              onUpdateSubject={updateSubject}
              onDeleteSubject={deleteSubject}
              onAddAssignment={addAssignment}
              onDeleteAssignment={deleteAssignment}
            />
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500">
          Ứng dụng Xếp Thời Khóa Biểu Trường Tiểu Học • Miễn phí & Mã nguồn mở • Thiết kế dành cho Giáo viên
        </div>
      </footer>
    </div>
  );
}
