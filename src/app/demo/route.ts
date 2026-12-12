import { NextResponse, type NextRequest } from 'next/server';
import { DEMO_COOKIE, DEMO_OPS_COOKIE } from '@/lib/demo/cookies';

// Entrar (o reiniciar): marca la visita como demo y abre el dashboard real con datos inventados.
export function GET(request: NextRequest) {
  const res = NextResponse.redirect(new URL('/dashboard', request.url));
  res.cookies.set(DEMO_COOKIE, '1', { path: '/', httpOnly: true, sameSite: 'lax' });
  res.cookies.delete(DEMO_OPS_COOKIE);
  return res;
}
