import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";
import { convertMinor, type Currency } from "@/lib/money";
/** Atomic transfer: both legs are written in one DB transaction, ownership checked server-side. */
export function transfer(userId: string, i: { fromId: string; toId: string; amount: number; date: Date; note?: string }) {
  if (i.fromId === i.toId) throw new HttpError(400, "Choose two different accounts");
  if (!Number.isInteger(i.amount) || i.amount <= 0) throw new HttpError(400, "Amount must be positive");
  return db.$transaction(async (tx) => {
    const accts = await tx.account.findMany({ where: { id: { in: [i.fromId, i.toId] }, userId } });
    const from = accts.find((a) => a.id === i.fromId), to = accts.find((a) => a.id === i.toId);
    if (!from || !to) throw new HttpError(404, "Account not found");
    const group = randomUUID();
    const base = { userId, type: "TRANSFER" as const, date: i.date, transferGroupId: group };
    await tx.transaction.create({ data: { ...base, accountId: from.id, amount: -i.amount, note: i.note ?? `To ${to.name}` } });
    await tx.transaction.create({ data: { ...base, accountId: to.id, amount: convertMinor(i.amount, from.currency as Currency, to.currency as Currency), note: i.note ?? `From ${from.name}` } });
    return { transferGroupId: group };
  });
}
