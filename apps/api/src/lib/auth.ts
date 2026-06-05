import { hash, compare } from "bcryptjs";

const BCRYPT_ROUNDS = 12;

// ─── Şifre Yönetimi ─────────────────────────────────────────────────────────
export async function hashPassword(password: string): Promise<string> {
  return hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string,
): Promise<boolean> {
  return compare(password, hashedPassword);
}

// ─── Session Token Üretimi ──────────────────────────────────────────────────
// crypto.randomUUID + rastgele hex → güvenli, tahmin edilemez token
export function generateSessionToken(): string {
  const uuid = crypto.randomUUID();
  const randomBytes = crypto.getRandomValues(new Uint8Array(16));
  const hex = Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${uuid}-${hex}`;
}

// ─── Session Süresi ─────────────────────────────────────────────────────────
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 gün

export function createSessionExpiry(): Date {
  return new Date(Date.now() + SESSION_DURATION_MS);
}

// Sliding window: son %25'lik dilime girildiyse süreyi uzat
export function shouldExtendSession(expiresAt: Date): boolean {
  const remaining = expiresAt.getTime() - Date.now();
  const threshold = SESSION_DURATION_MS * 0.25; // son %25
  return remaining < threshold;
}
