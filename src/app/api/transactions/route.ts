import { z } from "zod";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { HttpError, route } from "@/lib/http";
import { parseMoney } from "@/lib/money";
const create = z.object({ accountId: z.string(), categoryId: z.string().optional(), type: z.enum(["INCOME", "EXPENSE"]), amount: z.string(), date: z.coerce.date(), note: z.string().max(500).optional() });
const list = z.object({ page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(25), q: z.string().optional(), type: z.enum(["INCOME", "EXPENSE", "TRANSFER"]).optional(), accountId: z.string().optional(), from: z.coerce.date().optional(), to: z.coerce.date().optional() });
export const GET = route(async (req) => {
  const userId = await requireUserId();
  const p = list.parse(Object.fromEntries(new URL(req.url).searchParams));
  const where = { userId, type: p.type, accountId: p.accountId, date: { gte: p.from, lte: p.to }, ...(p.q ? { note: { contains: p.q, mode: "insensitive" as const } } : {}) };
  const [items, total] = await Promise.all([db.transaction.findMany({ where, orderBy: { date: "desc" }, skip: (p.page - 1) * p.pageSize, take: p.pageSize }), db.transaction.count({ where })]);
  return Response.json({ items, total, page: p.page, pageSize: p.pageSize });
});
export const POST = route(async (req) => {
  const userId = await requireUserId();
  const b = create.parse(await req.json());
  let minor: number; try { minor = parseMoney(b.amount); } catch { throw new HttpError(400, "Invalid amount"); }
  if (minor <= 0) throw new HttpError(400, "Amount must be positive");
  if (!(await db.account.findFirst({ where: { id: b.accountId, userId } }))) throw new HttpError(404, "Account not found");
  if (b.categoryId && !(await db.category.findFirst({ where: { id: b.categoryId, userId } }))) throw new HttpError(404, "Category not found");
  const tx = await db.transaction.create({ data: { userId, accountId: b.accountId, categoryId: b.categoryId, type: b.type, amount: b.type === "EXPENSE" ? -minor : minor, date: b.date, note: b.note } });
  return Response.json(tx, { status: 201 });
});
