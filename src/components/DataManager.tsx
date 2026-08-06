import React, { useState } from 'react';
import type { Teacher, ClassItem, Subject, Assignment } from '../types/database';
import { TeacherTab } from './TeacherTab';
import { ClassTab } from './ClassTab';
import { SubjectTab } from './SubjectTab';
import { AssignmentTab } from './AssignmentTab';
import { Users, School, BookOpen, CalendarCheck } from 'lucide-react';

interface Props {
  teachers: Teacher[];
  classes: ClassItem[];
  subjects: Subject[];
  assignments: Assignment[];
  onAddTeacher: (t: Omit<Teacher, 'id'>) => void;
  onUpdateTeacher: (id: string, t: Partial<Teacher>) => void;
  onDeleteTeacher: (id: string) => void;
  onAddClass: (c: Omit<ClassItem, 'id'>) => void;
  onUpdateClass: (id: string, c: Partial<ClassItem>) => void;
  onDeleteClass: (id: string) => void;
  onAddSubject: (s: Omit<Subject, 'id'>) => void;
  onUpdateSubject: (id: string, s: Partial<Subject>) => void;
  onDeleteSubject: (id: string) => void;
  onAddAssignment: (a: Omit<Assignment, 'id'>) => void;
  onDeleteAssignment: (id: string) => void;
}

type SubTab = 'teachers' | 'classes' | 'subjects' | 'assignments';

export const DataManager: React.FC<Props> = ({
  teachers,
  classes,
  subjects,
  assignments,
  onAddTeacher,
  onUpdateTeacher,
  onDeleteTeacher,
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
  onAddAssignment,
  onDeleteAssignment,
}) => {
  const [activeTab, setActiveTab] = useState<SubTab>('teachers');

  const tabs = [
    { id: 'teachers' as SubTab, label: 'Giáo viên', count: teachers.length, icon: Users, color: 'blue' },
    { id: 'classes' as SubTab, label: 'Lớp học', count: classes.length, icon: School, color: 'emerald' },
    { id: 'subjects' as SubTab, label: 'Môn học', count: subjects.length, icon: BookOpen, color: 'purple' },
    { id: 'assignments' as SubTab, label: 'Phân công', count: assignments.length, icon: CalendarCheck, color: 'indigo' },
  ];

  return (
    <div className="space-y-6">
      {/* Sub Navigation Bar */}
      <div className="flex border-b border-slate-200 bg-white px-4 rounded-xl shadow-xs">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-4 px-6 border-b-2 font-medium text-sm transition cursor-pointer ${
                isActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span
                className={`ml-1 text-xs px-2 py-0.5 rounded-full font-bold ${
                  isActive ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      {activeTab === 'teachers' && (
        <TeacherTab
          teachers={teachers}
          onAdd={onAddTeacher}
          onUpdate={onUpdateTeacher}
          onDelete={onDeleteTeacher}
        />
      )}

      {activeTab === 'classes' && (
        <ClassTab
          classes={classes}
          teachers={teachers}
          onAdd={onAddClass}
          onUpdate={onUpdateClass}
          onDelete={onDeleteClass}
        />
      )}

      {activeTab === 'subjects' && (
        <SubjectTab
          subjects={subjects}
          onAdd={onAddSubject}
          onUpdate={onUpdateSubject}
          onDelete={onDeleteSubject}
        />
      )}

      {activeTab === 'assignments' && (
        <AssignmentTab
          assignments={assignments}
          classes={classes}
          subjects={subjects}
          teachers={teachers}
          onAdd={onAddAssignment}
          onDelete={onDeleteAssignment}
        />
      )}
    </div>
  );
};
