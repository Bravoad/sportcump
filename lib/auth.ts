import { timingSafeEqual, createHmac } from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'sport_camps_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 8;

export type UserRole = 'admin' | 'manager' | 'owner';

export const roleLabels: Record<UserRole, string> = {
  admin: 'Администратор',
  manager: 'Менеджер',
  owner: 'Владелец лагеря'
};

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || 'dev-secret-change-me';
}

function sign(value: string): string {
  return createHmac('sha256', getSecret()).update(value).digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);

  if (aBuffer.length !== bBuffer.length) {
    return false;
  }

  return timingSafeEqual(aBuffer, bBuffer);
}

export function verifyPassword(password: string): boolean {
  return verifyStaffPassword(password) !== null;
}

export function verifyStaffPassword(password: string): UserRole | null {
  const rolePasswords: [UserRole, string | undefined][] = [
    ['admin', process.env.ADMIN_PASSWORD || 'change-me'],
    ['manager', process.env.MANAGER_PASSWORD],
    ['owner', process.env.CAMP_OWNER_PASSWORD]
  ];

  for (const [role, expected] of rolePasswords) {
    if (expected && safeEqual(password, expected)) {
      return role;
    }
  }

  return null;
}

export function createAdminToken(role: UserRole = 'admin'): string {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = `${expiresAt}:${role}`;
  return `${payload}.${sign(payload)}`;
}

export function getRoleFromAdminToken(token?: string): UserRole | null {
  if (!token) {
    return null;
  }

  const [payload, signature] = token.split('.');
  if (!payload || !signature) {
    return null;
  }

  const [expiresAt, role = 'admin'] = payload.split(':');
  if (role !== 'admin' && role !== 'manager' && role !== 'owner') {
    return null;
  }

  const expiresTimestamp = Number(expiresAt);
  if (!Number.isFinite(expiresTimestamp) || expiresTimestamp < Date.now()) {
    return null;
  }

  const isCurrentSignatureValid = safeEqual(signature, sign(payload));
  const isLegacySignatureValid = !payload.includes(':') && safeEqual(signature, sign(expiresAt));

  return isCurrentSignatureValid || isLegacySignatureValid ? role : null;
}

export function verifyAdminToken(token?: string): boolean {
  return getRoleFromAdminToken(token) !== null;
}

export async function isAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  return verifyAdminToken(cookieStore.get(COOKIE_NAME)?.value);
}

export async function getCurrentUserRole(): Promise<UserRole | null> {
  const cookieStore = await cookies();
  return getRoleFromAdminToken(cookieStore.get(COOKIE_NAME)?.value);
}

export function isRoleAllowed(role: UserRole | null, allowedRoles: UserRole[]): boolean {
  return Boolean(role && allowedRoles.includes(role));
}

export async function setAdminCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000
  });
}

export async function clearAdminCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0
  });
}
