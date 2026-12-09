import { listDocuments, saveDocument } from '@/lib/student-info/documents';
import { body, parse, query, routes } from '@/lib/student-info/http';
import {
  createDocumentSchema,
  documentListSchema,
  emptyQuerySchema,
  idSchema,
} from '@/lib/student-info/schemas';

const handle = routes({
  GET: async (req, ctx, params) => {
    return listDocuments(
      ctx,
      parse(idSchema, params.studentId),
      query(req, documentListSchema),
    );
  },
  POST: async (req, ctx, params) => {
    query(req, emptyQuerySchema);
    const id = parse(idSchema, params.studentId);
    const input = await body(req, createDocumentSchema, 1048576);
    return {
      data: await saveDocument(ctx, input.id, id, input, 0),
      location: `/api/student-info/documents/${input.id}`,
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
