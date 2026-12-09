import { changeDocumentDeletion } from '@/lib/student-info/documents';
import { body, parse, query, routes } from '@/lib/student-info/http';
import {
  emptyQuerySchema,
  idSchema,
  revisionSchema,
} from '@/lib/student-info/schemas';

const handle = routes({
  POST: async (req, ctx, params) => {
    query(req, emptyQuerySchema);
    const id = parse(idSchema, params.documentId);
    const input = await body(req, revisionSchema);
    return {
      data: await changeDocumentDeletion(
        ctx,
        id,
        input.expected_revision,
        true,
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
