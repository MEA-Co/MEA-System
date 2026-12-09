import { body, parse, query, routes } from '@/lib/student-info/http';
import {
  emptyQuerySchema,
  idSchema,
  revisionSchema,
  studentDetailSchema,
  updateStudentSchema,
} from '@/lib/student-info/schemas';
import {
  changeStudentDeletion,
  getStudent,
  saveStudent,
} from '@/lib/student-info/students';

const handle = routes({
  GET: async (req, ctx, params) => {
    const id = parse(idSchema, params.studentId);
    const q = query(req, studentDetailSchema);
    return { data: await getStudent(ctx, id, q.include_deleted) };
  },
  PUT: async (req, ctx, params) => {
    query(req, emptyQuerySchema);
    const id = parse(idSchema, params.studentId);
    const input = await body(req, updateStudentSchema);
    return { data: await saveStudent(ctx, id, input, input.expected_revision) };
  },
  DELETE: async (req, ctx, params) => {
    query(req, emptyQuerySchema);
    const id = parse(idSchema, params.studentId);
    const input = await body(req, revisionSchema);
    return {
      data: await changeStudentDeletion(
        ctx,
        id,
        input.expected_revision,
        false,
      ),
    };
  },
});
export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const HEAD = handle;
export const OPTIONS = handle;
