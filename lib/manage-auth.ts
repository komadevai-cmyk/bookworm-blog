import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const MANAGE_COOKIE_NAME = 'bw_blog_manage_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getAdminPassword(): string {
  return (process.env.BLOG_ADMIN_PASSWORD || '').trim();
}

function getSigningSecret(): string {
  const explicit = (process.env.BLOG_ADMIN_SESSION_SECRET || '').trim();
  if (explicit) return explicit;
  const pwd = getAdminPassword();
  return crypto.createHash('sha256').update(`bw-blog-manage-v1:${pwd}`).digest('hex');
}

export function isAdminConfigured(): boolean {
  return getAdminPassword().length >= 6;
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  if (!expected || expected.length < 6) return false;
  const a = Buffer.from(candidate || '', 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = `${exp}.${nonce}`;
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !isAdminConfigured()) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const payload = `${expStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');
  const a = Buffer.from(sig, 'hex');
  const b = Buffer.from(expectedSig, 'hex');
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isRequestAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  const tok = jar.get(MANAGE_COOKIE_NAME)?.value;
  return verifySessionToken(tok);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/blog',
    maxAge: SESSION_TTL_SECONDS,
  };
}
