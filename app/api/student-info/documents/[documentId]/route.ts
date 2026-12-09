import {
  changeDocumentDeletion,
  getDocument,
  saveDocument,
} from '@/lib/student-info/documents';
import { body, parse, query, routes } from '@/lib/student-info/http';
import {
  documentDetailSchema,
  emptyQuerySchema,
  idSchema,
  revisionSchema,
  updateDocumentSchema,
} from '@/lib/student-info/schemas';

const handle = routes({
  GET: async (req, ctx, params) => {
    const id = parse(idSchema, params.documentId);
    const q = query(req, documentDetailSchema);
    return {
      data: await getDocument(
        ctx,
        id,
        q.include_deleted,
        q.include_deleted_student,
      ),
    };
  },
  PUT: async (req, ctx, params) => {
    query(req, emptyQuerySchema);
    const id = parse(idSchema, params.documentId);
    const input = await body(req, updateDocumentSchema, 1048576);
    return {
      data: await saveDocument(
        ctx,
        id,
        input.student_id,
        input,
        input.expected_revision,
      ),
    };
  },
  DELETE: async (req, ctx, params) => {
    query(req, emptyQuerySchema);
    const id = parse(idSchema, params.documentId);
    const input = await body(req, revisionSchema);
    return {
      data: await changeDocumentDeletion(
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
