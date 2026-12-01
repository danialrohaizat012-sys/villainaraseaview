import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "vis_admin";
const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET wajib ditetapkan di production");
  return new TextEncoder().encode(s || "dev-only-secret-change-me");
};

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

