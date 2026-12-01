import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "vis_admin";
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || "dev-only-secret-change-me");

export type Session = { id: number; email: string; name: string };

export async function createSessionToken(s: Session) {
  return new SignJWT({ ...s })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function verifySessionToken(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { id: payload.id as number, email: payload.email as string, name: payload.name as string };
  } catch {
    return null;
  }
}

