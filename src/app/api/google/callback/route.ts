import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { exchangeCodeForRefreshToken } from '@/lib/google-calendar';
import { encryptToken } from '@/lib/crypto';

export async function GET(request: NextRequest) {
    const url = new URL(request.url);
    const origin = url.origin;
    const code = url.searchParams.get('code');
    if (!code) return NextResponse.redirect(`${origin}/configuracion?google=error`);

    // Ver comentario en /api/google/connect - sin esto, el callback aceptaría
    // el "code" de la cuenta de Google de cualquiera, no solo la que esta
    // misma persona acaba de autorizar.
    const expectedState = request.cookies.get('google_oauth_state')?.value;
    const receivedState = url.searchParams.get('state');
    if (!expectedState || expectedState !== receivedState) {
        return NextResponse.redirect(`${origin}/configuracion?google=error`);
    }

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.redirect(`${origin}/login`);

    const refreshToken = await exchangeCodeForRefreshToken(code, `${origin}/api/google/callback`);
    if (!refreshToken) return NextResponse.redirect(`${origin}/configuracion?google=error`);

    // google_calendar_id se deja en null a propósito - se crea (o se
    // encuentra) la primera vez que se agrega un evento de verdad, no acá.
    // El refresh token se cifra antes de guardarlo - RLS ya evita que otro
    // usuario lo lea vía la app, esto protege además contra un leak directo
    // de la base de datos (ver lib/crypto.ts).
    const { error } = await supabase
        .from('profiles')
        .update({ google_refresh_token: encryptToken(refreshToken) })
        .eq('id', user.id);
    if (error) return NextResponse.redirect(`${origin}/configuracion?google=error`);

    const response = NextResponse.redirect(`${origin}/configuracion?google=conectado`);
    response.cookies.delete('google_oauth_state');
    return response;
}
