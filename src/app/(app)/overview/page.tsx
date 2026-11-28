import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { convertMinor, formatMoney, type Currency } from "@/lib/money";
import { getBalances } from "@/server/balances";
const NAV = ["overview", "transactions", "wallets", "budgets", "goals", "insights", "settings"];
export default async function Overview() {
  const uid = await getUserId(); if (!uid) redirect("/login");
  const start = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const [accounts, month] = await Promise.all([getBalances(uid), db.transaction.findMany({ where: { userId: uid, date: { gte: start }, type: { not: "TRANSFER" } }, include: { account: true } })]);
  const eur = (m: number, c: string) => convertMinor(m, c as Currency, "EUR");
  const net = accounts.reduce((s, a) => s + eur(a.balance, a.currency), 0);
  const income = month.filter((t) => t.amount > 0).reduce((s, t) => s + eur(t.amount, t.account.currency), 0);
  const spent = -month.filter((t) => t.amount < 0).reduce((s, t) => s + eur(t.amount, t.account.currency), 0);
  return (
    <div className="shell">
      <nav className="side" aria-label="Main"><strong style={{ padding: "0 10px 16px", fontSize: 18 }}>Finora</strong>{NAV.map((n) => <a key={n} href={`/${n}`} aria-current={n === "overview" ? "page" : undefined} style={{ textTransform: "capitalize" }}>{n}</a>)}</nav>
      <main className="page">
        <p className="muted">Net worth, EUR at manual reference rates</p>
        <div className="big" style={{ margin: "4px 0 24px" }}>{formatMoney(net, "EUR")}</div>
        <div className="row"><span className="muted">Income this month</span><b>{formatMoney(income, "EUR")}</b></div>
        <div className="row"><span className="muted">Expenses this month</span><b>{formatMoney(spent, "EUR")}</b></div>
        <div className="row"><span className="muted">Savings rate</span><b>{income ? Math.round(((income - spent) / income) * 100) : 0}%</b></div>
        <h2 style={{ fontWeight: 600, margin: "32px 0 4px" }}>Wallets</h2>
        {accounts.length ? accounts.map((a) => <div className="row" key={a.id}><span>{a.name} <span className="muted">· {a.currency}</span></span><b>{formatMoney(a.balance, a.currency)}</b></div>) : <p className="muted">No wallets yet.</p>}
      </main>
    </div>
  );
}
