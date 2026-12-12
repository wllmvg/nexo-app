import { NextResponse, type NextRequest } from 'next/server';
import { DEMO_COOKIE, DEMO_OPS_COOKIE } from '@/lib/demo/cookies';

export function GET(request: NextRequest) {
  const res = NextResponse.redirect(new URL('/', request.url));
  res.cookies.delete(DEMO_COOKIE);
  res.cookies.delete(DEMO_OPS_COOKIE);
  return res;
}
