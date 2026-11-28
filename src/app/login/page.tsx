"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export default function Login() {
  const r = useRouter(); const [mode, setMode] = useState<"login" | "register">("login"); const [err, setErr] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr("");
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) r.push("/overview"); else setErr((await res.json()).error ?? "Something went wrong");
  }
  return (
    <main className="page" style={{ maxWidth: 400, paddingTop: 96 }}>
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 20 }}>{mode === "login" ? "Sign in to Finora" : "Create your account"}</h1>
      <form onSubmit={submit}>
        {mode === "register" && <input className="field" name="name" placeholder="Name" autoComplete="name" />}
        <input className="field" name="email" type="email" placeholder="Email" required autoComplete="email" />
        <input className="field" name="password" type="password" placeholder="Password (10+ characters)" required minLength={mode === "register" ? 10 : 1} autoComplete={mode === "login" ? "current-password" : "new-password"} />
        {err && <p role="alert" style={{ color: "var(--rd)", marginBottom: 12 }}>{err}</p>}
        <button className="btn p" style={{ width: "100%" }}>{mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <button className="muted" style={{ marginTop: 16, background: "none", border: 0, cursor: "pointer" }} onClick={() => setMode(mode === "login" ? "register" : "login")}>{mode === "login" ? "New here? Create an account" : "Have an account? Sign in"}</button>
    </main>
  );
}
