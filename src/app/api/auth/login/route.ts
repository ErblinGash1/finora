import bcrypt from "bcryptjs";
import { z } from "zod";
import { createSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { HttpError, route } from "@/lib/http";
const schema = z.object({ email: z.string().email().toLowerCase(), password: z.string().min(1) });
export const POST = route(async (req) => {
  const { email, password } = schema.parse(await req.json());
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(401, "Invalid email or password");
  await createSession(user.id);
  return Response.json({ ok: true });
});
