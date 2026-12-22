import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * One-person login for /admin. ADMIN_PASSWORD_HASH ("salt.hash") is created by
 * `npm run admin:password`. It also signs the session cookie, so changing the
 * password signs every device out.
 */
const COOKIE = "tecviziq_admin";
const DAYS = 7;

const secret = () => process.env.ADMIN_PASSWORD_HASH ?? "";
export const passwordIsSet = () => /^[0-9a-f]{32}\.[0-9a-f]{128}$/.test(secret());

const sign = (value: string) => createHmac("sha256", secret()).update(`session:${value}`).digest("hex");

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function checkPassword(password: string) {
  if (!passwordIsSet() || password.length > 200) return false;
  const [salt, hash] = secret().split(".");
  return same(scryptSync(password, salt, 64).toString("hex"), hash);
}

export async function startSession() {
  const expires = String(Date.now() + DAYS * 86_400_000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86_400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value || !passwordIsSet()) return false;
  const [expires, signature] = value.split(".");
  return Boolean(signature) && same(signature, sign(expires)) && Number(expires) > Date.now();
}
