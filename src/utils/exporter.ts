import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { ScheduleEntry, Teacher, ClassItem, Subject } from '../types/database';

const DAYS = [
  { id: 2, label: 'Thứ 2' },
  { id: 3, label: 'Thứ 3' },
  { id: 4, label: 'Thứ 4' },
  { id: 5, label: 'Thứ 5' },
  { id: 6, label: 'Thứ 6' },
  { id: 7, label: 'Thứ 7' },
];

export function exportClassTimetablesToExcel(
  classes: ClassItem[],
  teachers: Teacher[],
  subjects: Subject[],
  scheduleEntries: ScheduleEntry[]
) {
  const wb = XLSX.utils.book_new();

  classes.forEach((cls) => {
    const data: Array<Array<string>> = [
      [`THỜI KHÓA BIỂU - ${cls.name.toUpperCase()}`],
      ['Tiết / Buổi', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'],
      ['BUỔI SÁNG'],
    ];

    // Morning Periods 1-5
    for (let period = 1; period <= 5; period++) {
      const row = [`Tiết ${period}`];
      DAYS.forEach((day) => {
        const entry = scheduleEntries.find(
          (e) => e.class_id === cls.id && e.day_of_week === day.id && e.period_no === period
        );
        if (entry) {
          const subj = subjects.find((s) => s.id === entry.subject_id);
          const t = teachers.find((teacher) => teacher.id === entry.teacher_id);
          row.push(`${subj?.name || ''} (${t?.code || ''})`);
        } else {
          row.push('-');
        }
      });
      data.push(row);
    }

    data.push(['BUỔI CHIỀU']);

    // Afternoon Periods 6-10
    for (let period = 6; period <= 10; period++) {
      const row = [`Tiết ${period}`];
      DAYS.forEach((day) => {
        const entry = scheduleEntries.find(
          (e) => e.class_id === cls.id && e.day_of_week === day.id && e.period_no === period
        );
        if (entry) {
          const subj = subjects.find((s) => s.id === entry.subject_id);
          const t = teachers.find((teacher) => teacher.id === entry.teacher_id);
          row.push(`${subj?.name || ''} (${t?.code || ''})`);
        } else {
          row.push('-');
        }
      });
      data.push(row);
    }

    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [{ wch: 12 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, ws, cls.name);
  });

  XLSX.writeFile(wb, `ThoiKhoaBieu_TruongTieuHoc_${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportTeacherTimetablesToExcel(
  teachers: Teacher[],
  classes: ClassItem[],
  subjects: Subject[],
  scheduleEntries: ScheduleEntry[]
) {
  const wb = XLSX.utils.book_new();

  teachers.forEach((t) => {
    const data: Array<Array<string>> = [
      [`LỊCH DẠY TUẦN - GIÁO VIÊN: ${t.name.toUpperCase()} (${t.code})`],
      ['Tiết / Buổi', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'],
      ['BUỔI SÁNG'],
    ];

    for (let period = 1; period <= 5; period++) {
      const row = [`Tiết ${period}`];
      DAYS.forEach((day) => {
        const entry = scheduleEntries.find(
          (e) => e.teacher_id === t.id && e.day_of_week === day.id && e.period_no === period
        );
        if (entry) {
          const subj = subjects.find((s) => s.id === entry.subject_id);
          const cls = classes.find((c) => c.id === entry.class_id);
          row.push(`${subj?.name || ''} - ${cls?.name || ''}`);
        } else {
          row.push('-');
        }
      });
      data.push(row);
    }

    data.push(['BUỔI CHIỀU']);

    for (let period = 6; period <= 10; period++) {
      const row = [`Tiết ${period}`];
      DAYS.forEach((day) => {
        const entry = scheduleEntries.find(
          (e) => e.teacher_id === t.id && e.day_of_week === day.id && e.period_no === period
        );
        if (entry) {
          const subj = subjects.find((s) => s.id === entry.subject_id);
          const cls = classes.find((c) => c.id === entry.class_id);
          row.push(`${subj?.name || ''} - ${cls?.name || ''}`);
        } else {
          row.push('-');
        }
      });
      data.push(row);
    }

    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [{ wch: 12 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, ws, t.code);
  });

  XLSX.writeFile(wb, `LichDay_GiaoVien_${new Date().toISOString().split('T')[0]}.xlsx`);
}

export async function exportElementToPDF(elementId: string, fileName: string) {
  const element = document.getElementById(elementId);
  if (!element) {
    alert('Không tìm thấy bảng TKB để in');
    return;
  }

  try {
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 280;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 8, 8, imgWidth, imgHeight);
    pdf.save(`${fileName}.pdf`);
  } catch (err) {
    console.error('PDF export failed:', err);
    alert('Lỗi xuất file PDF');
  }
}
