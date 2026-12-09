import {
  type Context,
  page,
  pick,
  searchPattern,
  timeout,
  unwrap,
} from './http';
import type { DocumentListQuery, DocumentWrite } from './schemas';
import type { DocumentSummary, StudentDocument } from './types';

import 'server-only';

const summaryKeys = [
  'id',
  'student_id',
  'title',
  'recorded_at',
  'week_number',
  'topic',
  'source',
  'revision',
  'updated_at',
  'deleted_at',
] as const;
const documentKeys = [
  ...summaryKeys,
  'content',
  'save_id',
  'created_by',
  'updated_by',
  'deleted_by',
  'created_at',
] as const;
export async function listDocuments(
  { supabase }: Context,
  studentId: string,
  q: DocumentListQuery,
) {
  let parent = supabase.from('students').select('id').eq('id', studentId);
  if (!q.include_deleted_student) parent = parent.is('deleted_at', null);
  unwrap(await parent.abortSignal(timeout()).maybeSingle());
  let builder = supabase
    .from('student_documents')
    .select(`${summaryKeys.join(',')},students!inner(id)`)
    .eq('student_id', studentId);
  if (!q.include_deleted_student)
    builder = builder.is('students.deleted_at', null);
  if (q.state === 'active') builder = builder.is('deleted_at', null);
  if (q.state === 'deleted') builder = builder.not('deleted_at', 'is', null);
  if (q.week_number !== undefined)
    builder = builder.eq('week_number', q.week_number);
  if (q.q) {
    const pattern = searchPattern(q.q);
    builder = builder.filter(
      q.search_in ?? 'title',
      pattern.operator,
      pattern.value,
    );
  }
  const rows = unwrap(
    await builder
      .order('recorded_at', { ascending: false })
      .order('id', { ascending: false })
      .range(q.offset, q.offset + q.limit)
      .abortSignal(timeout()),
  ) as unknown as DocumentSummary[];
  return page(
    rows.map((row) => pick(row, summaryKeys)),
    q.limit,
    q.offset,
  );
}
export async function getDocument(
  { supabase }: Context,
  id: string,
  includeDeleted: boolean,
  includeDeletedStudent: boolean,
): Promise<StudentDocument> {
  let builder = supabase
    .from('student_documents')
    .select(`${documentKeys.join(',')},students!inner(id)`)
    .eq('id', id);
  if (!includeDeleted) builder = builder.is('deleted_at', null);
  if (!includeDeletedStudent) builder = builder.is('students.deleted_at', null);
  return pick(
    unwrap(
      await builder.abortSignal(timeout()).maybeSingle(),
    ) as unknown as StudentDocument,
    documentKeys,
  );
}
export async function saveDocument(
  { supabase }: Context,
  id: string,
  studentId: string,
  input: Omit<DocumentWrite, 'student_id' | 'expected_revision'>,
  revision: number,
): Promise<StudentDocument> {
  return pick(
    unwrap(
      await supabase
        .rpc('save_student_document', {
          p_id: id,
          p_student_id: studentId,
          p_title: input.title,
          p_content: input.content,
          p_recorded_at: input.recorded_at,
          p_week_number: input.week_number,
          p_topic: input.topic,
          p_expected_revision: revision,
          p_save_id: input.save_id,
        })
        .abortSignal(timeout()),
    ) as StudentDocument,
    documentKeys,
  );
}
export async function changeDocumentDeletion(
  { supabase }: Context,
  id: string,
  revision: number,
  restore: boolean,
): Promise<StudentDocument> {
  return pick(
    unwrap(
      await supabase
        .rpc(restore ? 'restore_student_document' : 'delete_student_document', {
          p_id: id,
          p_expected_revision: revision,
        })
        .abortSignal(timeout()),
    ) as StudentDocument,
    documentKeys,
  );
}
