import { body, query, routes } from '@/lib/student-info/http';
import {
  createStudentSchema,
  emptyQuerySchema,
  studentListSchema,
} from '@/lib/student-info/schemas';
import { listStudents, saveStudent } from '@/lib/student-info/students';

const handle = routes({
  GET: async (req, ctx) => {
    return listStudents(ctx, query(req, studentListSchema));
  },
  POST: async (req, ctx) => {
    query(req, emptyQuerySchema);
    const input = await body(req, createStudentSchema);
    return {
      data: await saveStudent(ctx, input.id, input, 0),
      location: `/api/student-info/students/${input.id}`,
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
