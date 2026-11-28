import { ZodError } from "zod";
export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
/** Wraps a route handler: maps validation/auth errors to proper JSON responses. */
export const route = (fn: (req: Request) => Promise<Response>) => async (req: Request) => {
  try { return await fn(req); }
  catch (e) {
    if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
    if (e instanceof ZodError) return Response.json({ error: "Invalid input", issues: e.flatten() }, { status: 400 });
    console.error(e); return Response.json({ error: "Server error" }, { status: 500 });
  }
};
