import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { DEMO_COOKIE } from '@/lib/demo/cookies';

// Corre en cada request. Dos trabajos:
//  1. Refrescar el token de sesión de Supabase (si expiró, lo renueva).
//  2. Redirigir a /login si alguien entra a una ruta protegida sin sesión,
//     y a /dashboard si alguien con sesión entra a /login.
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  // La demo no tiene sesión ni toca Supabase (ver lib/supabase/server.ts). /login sale de ella.
  const path = request.nextUrl.pathname;
  if (request.cookies.get(DEMO_COOKIE)?.value === '1' && path !== '/login' && path !== '/api/cron/weekly') {
    return path.startsWith('/api/google') ? NextResponse.redirect(new URL('/configuracion', request.url)) : response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value: '', ...options });
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  const isAuthRoute = request.nextUrl.pathname.startsWith('/login');
  // /restablecer-password llega con el token de recuperación en el fragmento
  // de la URL (#access_token=...), que nunca se manda al servidor - en el
  // primer request todavía no hay sesión, así que no puede exigirse una acá.
  const isPublicRoute = request.nextUrl.pathname === '/'
    || request.nextUrl.pathname === '/api/cron/weekly' // se protege con CRON_SECRET
    || request.nextUrl.pathname.startsWith('/demo') // entrar y salir de la demo
    || request.nextUrl.pathname === '/olvide-password'
    || request.nextUrl.pathname === '/restablecer-password'
    || isAuthRoute;

  if (!user && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  // "Abrir la app en" (Configuración). Solo rutas de la lista, nunca el valor crudo.
  const chosen = request.cookies.get('startPage')?.value;
  const startPage = ['/transacciones', '/presupuestos'].includes(chosen ?? '') ? chosen! : '/dashboard';
  if (user && (isAuthRoute || (chosen && request.nextUrl.pathname === '/'))) {
    return NextResponse.redirect(new URL(startPage, request.url));
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg).*)'],
};
