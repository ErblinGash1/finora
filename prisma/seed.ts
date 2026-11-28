import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
// Demo workspace: isolated in its own user (isDemo = true). Login: demo@finora.local / demo-password-123
async function main() {
  await db.user.deleteMany({ where: { email: "demo@finora.local" } });
  const u = await db.user.create({ data: { email: "demo@finora.local", name: "Demo", isDemo: true, passwordHash: await bcrypt.hash("demo-password-123", 12), preference: { create: {} } } });
  const cats = await Promise.all(["Housing", "Groceries", "Dining", "Salary"].map((name) => db.category.create({ data: { userId: u.id, name } })));
  const c = Object.fromEntries(cats.map((x) => [x.name, x.id]));
  const main = await db.account.create({ data: { userId: u.id, name: "Current", type: "BANK", openingBalance: 200000 } });
  await db.account.create({ data: { userId: u.id, name: "Reserve", type: "SAVINGS", openingBalance: 800000 } });
  const now = new Date();
  for (let m = 0; m < 4; m++) {
    const d = (day: number) => new Date(now.getFullYear(), now.getMonth() - m, day);
    const row = (type: "INCOME" | "EXPENSE", amount: number, cat: string, day: number, note: string) => ({ userId: u.id, accountId: main.id, categoryId: c[cat], type, amount, date: d(day), note });
    await db.transaction.createMany({ data: [row("INCOME", 330000, "Salary", 1, "Salary"), row("EXPENSE", -92000, "Housing", 3, "Rent"), row("EXPENSE", -41000, "Groceries", 9, "Market"), row("EXPENSE", -12500, "Dining", 14, "Restaurant")] });
  }
}
main().finally(() => db.$disconnect());
