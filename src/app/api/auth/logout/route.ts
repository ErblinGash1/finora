import { destroySession } from "@/lib/auth";
export const POST = async () => { await destroySession(); return Response.json({ ok: true }); };
