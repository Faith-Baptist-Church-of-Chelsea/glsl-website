// Assembly tracker — the team sign-in for /log (server only).
//
// One shared password, set as TRACKER_PASSWORD in the Vercel project.
// Signing in sets a cookie that is good for 30 days. The cookie is signed
// with the password itself, so changing the password in Vercel signs
// everyone out at once — which is exactly what you want if it ever leaks.

import { cookies } from "next/headers";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "glsl_team";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

const secret = () => process.env.TRACKER_PASSWORD ?? "";

/** False until TRACKER_PASSWORD is set (to something of real length). */
export function trackerConfigured(): boolean {
  return secret().length >= 8;
}

const sign = (expires: number) =>
  createHmac("sha256", secret()).update(`glsl-team:${expires}`).digest("hex");

export function passwordMatches(input: string): boolean {
  if (!trackerConfigured()) return false;
  // Hash both sides so the comparison takes the same time whatever was typed.
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(secret()).digest();
  return timingSafeEqual(a, b);
}

export async function isSignedIn(): Promise<boolean> {
  if (!trackerConfigured()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [expStr, mac] = value.split(".");
  const expires = Number(expStr);
  if (!mac || !Number.isFinite(expires) || expires < Date.now() / 1000) return false;
  const good = sign(expires);
  return mac.length === good.length && timingSafeEqual(Buffer.from(mac), Buffer.from(good));
}

export async function signIn(): Promise<void> {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS;
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function signOut(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
