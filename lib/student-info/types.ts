import type { StudentPeriod } from '@/lib/profile';

export type StudentSummary = {
  id: string;
  name: string;
  student_period: StudentPeriod | null;
  memo: string | null;
  profile_id: string | null;
  revision: number;
  updated_at: string;
  deleted_at: string | null;
};
type Audit = {
  save_id: string;
  created_by: string;
  updated_by: string;
  deleted_by: string | null;
  created_at: string;
};
export type Student = StudentSummary & Audit;
export type DocumentSummary = {
  id: string;
  student_id: string;
  title: string;
  recorded_at: string;
  week_number: number | null;
  topic: string | null;
  source: 'operator_manual' | 'weekly_form';
  revision: number;
  updated_at: string;
  deleted_at: string | null;
};
export type StudentDocument = DocumentSummary & Audit & { content: string };
export type Page<T> = {
  data: T[];
  page: {
    limit: number;
    offset: number;
    has_more: boolean;
    next_offset: number | null;
  };
};
export type ApiErrorBody = {
  error: { code: string; message: string; request_id: string };
};
