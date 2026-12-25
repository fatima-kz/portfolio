import { NextResponse } from 'next/server';
import { SESSION_COOKIE, safeEqual, sessionToken } from '../../../lib/developer/issue';

// Log in: POST { password }. Log out: DELETE.
export async function POST(req: Request) {
  const password = process.env.DEVELOPER_PASSWORD;
  if (!password) {
    return NextResponse.json({ error: 'DEVELOPER_PASSWORD is not set on the server.' }, { status: 503 });
  }

  const body = (await req.json().catch(() => ({}))) as { password?: unknown };
  const attempt = typeof body.password === 'string' ? body.password : '';

  if (!safeEqual(attempt, password)) {
    // Slow down guessing.
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.json({ error: 'Wrong password.' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, sessionToken(password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
