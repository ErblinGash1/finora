import bcrypt from "bcryptjs";
import { z } from "zod";
import { createSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { HttpError, route } from "@/lib/http";
const schema = z.object({ email: z.string().email().toLowerCase(), password: z.string().min(10).max(128), name: z.string().max(80).optional() });
const CATS = ["Housing", "Groceries", "Dining", "Transport", "Subscriptions", "Leisure", "Health", "Salary", "Other"];
export const POST = route(async (req) => {
  const { email, password, name } = schema.parse(await req.json());
  if (await db.user.findUnique({ where: { email } })) throw new HttpError(409, "Email already registered");
  const user = await db.user.create({ data: { email, name, passwordHash: await bcrypt.hash(password, 12), preference: { create: {} }, categories: { create: CATS.map((name) => ({ name })) } } });
  await createSession(user.id);
  return Response.json({ ok: true }, { status: 201 });
});
