import { z } from "zod";
import { requireUserId } from "@/lib/auth";
import { route } from "@/lib/http";
import { parseMoney } from "@/lib/money";
import { transfer } from "@/server/transfers";
const schema = z.object({ fromId: z.string(), toId: z.string(), amount: z.string(), date: z.coerce.date().default(() => new Date()), note: z.string().max(200).optional() });
export const POST = route(async (req) => {
  const userId = await requireUserId();
  const b = schema.parse(await req.json());
  return Response.json(await transfer(userId, { ...b, amount: parseMoney(b.amount) }), { status: 201 });
});
