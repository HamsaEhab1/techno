import { cookies } from "next/headers";
import {
  signSession,
  verifySession,
  type SessionPayload,
} from "@/lib/session-token";
import { SESSION_COOKIE } from "@/lib/constants";

const REMEMBER_DAYS = 30;
const DEFAULT_HOURS = 24;

function cookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export async function createSession(
  user: SessionPayload,
  rememberMe: boolean,
): Promise<void> {
  const maxAge = rememberMe
    ? REMEMBER_DAYS * 24 * 60 * 60
    : DEFAULT_HOURS * 60 * 60;
  const token = await signSession(user, maxAge);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, cookieOptions(maxAge));
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
