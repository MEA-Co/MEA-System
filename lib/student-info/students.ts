import {
  type Context,
  page,
  pick,
  searchPattern,
  timeout,
  unwrap,
} from './http';
import type { StudentListQuery, StudentWrite } from './schemas';
import type { Student, StudentSummary } from './types';

import 'server-only';

export const studentSummaryKeys = [
  'id',
  'name',
  'student_period',
  'memo',
  'profile_id',
  'revision',
  'updated_at',
  'deleted_at',
] as const;
const studentKeys = [
  ...studentSummaryKeys,
  'save_id',
  'created_by',
  'updated_by',
  'deleted_by',
  'created_at',
] as const;
export async function listStudents({ supabase }: Context, q: StudentListQuery) {
  let builder = supabase.from('students').select(studentSummaryKeys.join(','));
  if (q.state === 'active') builder = builder.is('deleted_at', null);
  if (q.state === 'deleted') builder = builder.not('deleted_at', 'is', null);
  if (q.q) {
    const pattern = searchPattern(q.q);
    builder = builder.filter('name', pattern.operator, pattern.value);
  }
  const rows = unwrap(
    await builder
      .order('updated_at', { ascending: false })
      .order('id', { ascending: false })
      .range(q.offset, q.offset + q.limit)
      .abortSignal(timeout()),
  ) as unknown as StudentSummary[];
  return page(
    rows.map((row) => pick(row, studentSummaryKeys)),
    q.limit,
    q.offset,
  );
}
export async function getStudent(
  { supabase }: Context,
  id: string,
  includeDeleted = false,
): Promise<Student> {
  let builder = supabase
    .from('students')
    .select(studentKeys.join(','))
    .eq('id', id);
  if (!includeDeleted) builder = builder.is('deleted_at', null);
  return pick(
    unwrap(
      await builder.abortSignal(timeout()).maybeSingle(),
    ) as unknown as Student,
    studentKeys,
  );
}
export async function saveStudent(
  { supabase }: Context,
  id: string,
  input: Omit<StudentWrite, 'expected_revision'>,
  revision: number,
): Promise<Student> {
  return pick(
    unwrap(
      await supabase
        .rpc('save_student', {
          p_id: id,
          p_name: input.name,
          p_student_period: input.student_period,
          p_memo: input.memo,
          p_profile_id: input.profile_id,
          p_expected_revision: revision,
          p_save_id: input.save_id,
        })
        .abortSignal(timeout()),
    ) as Student,
    studentKeys,
  );
}
export async function changeStudentDeletion(
  { supabase }: Context,
  id: string,
  revision: number,
  restore: boolean,
): Promise<Student> {
  return pick(
    unwrap(
      await supabase
        .rpc(restore ? 'restore_student' : 'delete_student', {
          p_id: id,
          p_expected_revision: revision,
        })
        .abortSignal(timeout()),
    ) as Student,
    studentKeys,
  );
}
