import Link from "next/link";
export default function Landing() {
  return (
    <main className="page" style={{ paddingTop: 96 }}>
      <p className="muted" style={{ fontWeight: 600 }}>Finora</p>
      <h1 className="big" style={{ maxWidth: 760, margin: "12px 0 20px" }}>Every account, budget and goal in one calm place.</h1>
      <p className="muted" style={{ maxWidth: 560, fontSize: 18 }}>Track wallets in EUR, USD, GBP and CHF, plan budgets, and see where your money goes. Your data stays yours: no bank syncing, no ads.</p>
      <div style={{ display: "flex", gap: 10, marginTop: 28 }}><Link className="btn p" href="/login">Get started</Link><Link className="btn" href="/login">Sign in</Link></div>
      <p className="muted" style={{ marginTop: 48, fontSize: 13 }}>Pricing and plans are not published yet.</p>
    </main>
  );
}
