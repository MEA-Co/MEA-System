import { z } from 'zod';

import { STUDENT_PERIODS } from '@/lib/profile';

const trim = (s: string) => s.replace(/^ +| +$/g, '');
const text = (max: number) =>
  z
    .string()
    .transform(trim)
    .refine((s) => Array.from(s).length >= 1 && Array.from(s).length <= max);
const nullableText = (max: number) =>
  z
    .string()
    .transform((s) => trim(s) || null)
    .pipe(
      z
        .string()
        .refine((s) => Array.from(s).length <= max)
        .nullable(),
    )
    .nullable();
const period = z
  .string()
  .transform((s) => trim(s) || null)
  .pipe(z.enum(STUDENT_PERIODS).nullable())
  .nullable();
export const idSchema = z.uuid();
const revision = z.number().int().min(1).max(2147483647);
const studentFields = {
  name: text(50),
  student_period: period,
  memo: nullableText(200),
  profile_id: idSchema.nullable(),
};
const documentFields = {
  title: text(200),
  content: z
    .string()
    .refine((s) => /\S/u.test(s) && Array.from(s).length <= 100000),
  recorded_at: z.iso
    .datetime({ offset: true })
    .refine(
      (s) =>
        Number.isFinite(Date.parse(s)) &&
        Date.parse(s) >= Date.parse('2000-01-01T00:00:00Z') &&
        !/\.\d{7}/.test(s),
    ),
  week_number: z.number().int().min(1).max(520).nullable(),
  topic: nullableText(100),
};
export const createStudentSchema = z.strictObject({
  ...studentFields,
  student_period: period.default(null),
  memo: nullableText(200).default(null),
  profile_id: idSchema.nullable().default(null),
  id: idSchema,
  save_id: idSchema,
});
export const updateStudentSchema = z.strictObject({
  ...studentFields,
  save_id: idSchema,
  expected_revision: revision,
});
export const createDocumentSchema = z.strictObject({
  ...documentFields,
  week_number: documentFields.week_number.default(null),
  topic: documentFields.topic.default(null),
  id: idSchema,
  save_id: idSchema,
});
export const updateDocumentSchema = z.strictObject({
  ...documentFields,
  student_id: idSchema,
  save_id: idSchema,
  expected_revision: revision,
});
export const revisionSchema = z.strictObject({ expected_revision: revision });
const integerQuery = (min: number, max: number) =>
  z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(min).max(max));
const boolQuery = z
  .enum(['true', 'false'])
  .transform((s) => s === 'true')
  .default(false);
const listFields = {
  limit: integerQuery(1, 100).default(20),
  offset: integerQuery(0, 10000).default(0),
  state: z.enum(['active', 'deleted', 'all']).default('active'),
  q: text(100).optional(),
};
export const studentListSchema = z.strictObject(listFields);
export const documentListSchema = z
  .strictObject({
    ...listFields,
    search_in: z.enum(['title', 'content']).optional(),
    week_number: integerQuery(1, 520).optional(),
    include_deleted_student: boolQuery,
  })
  .refine((s) => s.search_in === undefined || s.q !== undefined);
export const studentDetailSchema = z.strictObject({
  include_deleted: boolQuery,
});
export const documentDetailSchema = z.strictObject({
  include_deleted: boolQuery,
  include_deleted_student: boolQuery,
});
export const emptyQuerySchema = z.strictObject({});
export type StudentWrite = z.infer<typeof updateStudentSchema>;
export type DocumentWrite = z.infer<typeof updateDocumentSchema>;
export type StudentListQuery = z.infer<typeof studentListSchema>;
export type DocumentListQuery = z.infer<typeof documentListSchema>;
