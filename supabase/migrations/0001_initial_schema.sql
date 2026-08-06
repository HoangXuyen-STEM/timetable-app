-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Teachers table
CREATE TABLE IF NOT EXISTS public.teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL, -- e.g. GV01, GV02
  email TEXT,
  phone TEXT,
  color TEXT DEFAULT '#3b82f6', -- Color indicator for UI grid
  max_periods_per_day INT DEFAULT 5,
  unavailable_slots JSONB DEFAULT '[]'::jsonb, -- e.g. [{"day": 2, "period": 5}]
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Classes table
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE, -- e.g. 1A, 1B, 5A
  grade INT NOT NULL, -- 1 to 5
  main_teacher_id UUID REFERENCES public.teachers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Subjects table
CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, -- e.g. Toán, Tiếng Việt, Tiếng Anh, Âm nhạc
  code TEXT UNIQUE NOT NULL, -- e.g. TOAN, TV, TA
  color TEXT DEFAULT '#10b981',
  requires_special_room BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Teaching Assignments (Phân công giảng dạy per class & subject)
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  periods_per_week INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(class_id, subject_id)
);

-- 5. Timetable Schedule Entries (Các ô TKB đã xếp)
-- Slots: 1 week = Day 2 to Day 7 (Thứ 2 đến Thứ 7), Period 1 to 10 (Sáng: 1-5, Chiều: 6-10)
CREATE TABLE IF NOT EXISTS public.schedule_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 2 AND 7), -- 2 = Thứ 2, ..., 7 = Thứ 7
  period_no INT NOT NULL CHECK (period_no BETWEEN 1 AND 10), -- 1-5 (Sáng), 6-10 (Chiều)
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  -- Constraint 1: Một lớp không thể học 2 môn cùng 1 tiết
  CONSTRAINT unique_class_slot UNIQUE (day_of_week, period_no, class_id),
  
  -- Constraint 2: Một giáo viên không thể dạy 2 lớp cùng 1 tiết
  CONSTRAINT unique_teacher_slot UNIQUE (day_of_week, period_no, teacher_id)
);

-- Indexes for fast query
CREATE INDEX IF NOT EXISTS idx_schedule_class ON public.schedule_entries(class_id);
CREATE INDEX IF NOT EXISTS idx_schedule_teacher ON public.schedule_entries(teacher_id);
CREATE INDEX IF NOT EXISTS idx_schedule_slot ON public.schedule_entries(day_of_week, period_no);

-- Row Level Security (RLS) - Permissive for public collaborative app (No auth login required MVP)
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read/write teachers" ON public.teachers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write classes" ON public.classes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write subjects" ON public.subjects FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write assignments" ON public.assignments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write schedule_entries" ON public.schedule_entries FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime on schedule_entries
ALTER PUBLICATION supabase_realtime ADD TABLE public.schedule_entries;
