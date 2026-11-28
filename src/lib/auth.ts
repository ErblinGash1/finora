import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { HttpError } from "./http";
const NAME = "finora_session";
const key = () => { const s = process.env.SESSION_SECRET; if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ chars)"); return new TextEncoder().encode(s); };
export async function createSession(userId: string) {
  const token = await new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(userId).setExpirationTime("7d").sign(key());
  (await cookies()).set(NAME, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 604800 });
}
export const destroySession = async () => (await cookies()).delete(NAME);
export async function getUserId(): Promise<string | null> {
  const t = (await cookies()).get(NAME)?.value; if (!t) return null;
  try { return (await jwtVerify(t, key())).payload.sub ?? null; } catch { return null; }
}
export async function requireUserId() { const id = await getUserId(); if (!id) throw new HttpError(401, "Unauthorized"); return id; }
