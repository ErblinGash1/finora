import { db } from "@/lib/db";
/** Balance = opening balance + sum of signed transactions, scoped to the user. */
export async function getBalances(userId: string) {
  const [accounts, sums] = await Promise.all([
    db.account.findMany({ where: { userId, archived: false }, orderBy: { name: "asc" } }),
    db.transaction.groupBy({ by: ["accountId"], where: { userId }, _sum: { amount: true } }),
  ]);
  const m = new Map(sums.map((s) => [s.accountId, s._sum.amount ?? 0]));
  return accounts.map((a) => ({ ...a, balance: a.openingBalance + (m.get(a.id) ?? 0) }));
}
