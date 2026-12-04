import { createHmac, timingSafeEqual, scryptSync } from 'node:crypto';
export const duration = 8 * 60 * 60;
const secret = () => process.env.SESSION_SECRET || '';
export function configured() { return secret().length >= 32 && (process.env.ADMIN_PASSWORD || '').length >= 12; }
function sign(value) { return createHmac('sha256', secret()).update(value).digest('base64url'); }
export function token(expires = Date.now() + duration * 1000) {
  const value = `administrator.${expires}`;
  return `${value}.${sign(value)}`;
}
export function valid(value = '') {
  if (!configured() || typeof value !== 'string') return false;
  const [user, expiry, signature, extra] = value.split('.');
  if (!/^[A-Za-z0-9_-]{43}$/.test(signature || '') || extra || user !== 'administrator' || !/^\d+$/.test(expiry || '') || +expiry <= Date.now() || +expiry > Date.now() + duration * 1000 + 1000) return false;
  const expected = sign(`${user}.${expiry}`);
  return signature?.length === expected.length && timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
export function credentials(username, password) {
  if (!configured() || typeof username !== 'string' || typeof password !== 'string' || password.length > 256 || username.length > 100) return false;
  const hash = value => scryptSync(value, secret(), 32);
  const userOK = timingSafeEqual(hash(username), hash(process.env.ADMIN_USERNAME || 'administrator'));
  return timingSafeEqual(hash(password), hash(process.env.ADMIN_PASSWORD)) && userOK;
}
export function session(req) {
  const raw = (req.headers.cookie || '').split(';').find(x => x.trim().startsWith('session='));
  return valid(raw?.trim().slice(8));
}
