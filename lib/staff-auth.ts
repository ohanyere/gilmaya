import { createHash, timingSafeEqual } from 'node:crypto';

export function staffAuthorized(request: Request) {
  const user = process.env.GILMAYA_STAFF_USER;
  const password = process.env.GILMAYA_STAFF_PASSWORD;
  if (!user || !password) return false;
  const header = request.headers.get('authorization') || '';
  if (!header.startsWith('Basic ')) return false;
  let entered: string;
  try { entered = Buffer.from(header.slice(6), 'base64').toString('utf8'); } catch { return false; }
  const expected = createHash('sha256').update(`${user}:${password}`).digest();
  const actual = createHash('sha256').update(entered).digest();
  return timingSafeEqual(expected, actual);
}
