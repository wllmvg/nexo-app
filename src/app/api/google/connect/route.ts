import { NextResponse, type NextRequest } from 'next/server';
import { googleAuthUrl } from '@/lib/google-calendar';

// El middleware ya exige sesión para llegar hasta acá (no está en la lista
// de rutas públicas) - para cuando corre esto, ya sabemos quién es.
//
// state: sin esto, alguien podría autorizar la app con SU PROPIA cuenta de
// Google, capturar el "code" y engañar a otra persona (con sesión iniciada
// en Nexo) para que abra ese link - vinculando el calendario del atacante al
// perfil de la víctima (CSRF de OAuth). Se guarda en una cookie httpOnly de
// corta duración y se compara contra lo que Google devuelve en el callback.
export async function GET(request: NextRequest) {
    const redirectUri = `${new URL(request.url).origin}/api/google/callback`;
    const state = crypto.randomUUID();
    const response = NextResponse.redirect(googleAuthUrl(redirectUri, state));
    response.cookies.set('google_oauth_state', state, {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: 600,
        path: '/',
    });
    return response;
}
