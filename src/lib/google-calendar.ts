// Integración con Google Calendar vía REST directo (fetch) — la librería
// oficial `googleapis` es un cliente completo de docenas de APIs de Google;
// acá solo se necesitan 3 endpoints (token, calendars, events), así que
// pedirlos a mano es menos código y menos dependencia que instalarla entera.
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const CALENDAR_API = 'https://www.googleapis.com/calendar/v3';
export const NEXO_CALENDAR_NAME = 'Nexo - Pagos';

function requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) throw new Error(`Falta configurar ${name} — ver .env.local.example.`);
    return value;
}

// scope acotado a "eventos" y a calendarios que la app misma crea — nunca
// pide acceso a los demás calendarios de la persona.
export function googleAuthUrl(redirectUri: string, state: string): string {
    const params = new URLSearchParams({
        client_id: requireEnv('GOOGLE_CLIENT_ID'),
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.app.created',
        access_type: 'offline',
        // Sin esto, Google solo manda refresh_token la PRIMERA vez que alguien
        // autoriza la app — si se desconecta y vuelve a conectar, no llegaría
        // uno nuevo.
        prompt: 'consent',
        state,
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

export async function exchangeCodeForRefreshToken(code: string, redirectUri: string): Promise<string | null> {
    const res = await fetch(TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            client_id: requireEnv('GOOGLE_CLIENT_ID'),
            client_secret: requireEnv('GOOGLE_CLIENT_SECRET'),
            code,
            redirect_uri: redirectUri,
            grant_type: 'authorization_code',
        }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.refresh_token ?? null;
}

// El access token dura ~1h — se pide uno nuevo cada vez que hace falta en
// vez de guardarlo con su expiración; para "agregar un evento" ocasional no
// vale la pena la complejidad extra de cachearlo.
async function getAccessToken(refreshToken: string): Promise<string | null> {
    const res = await fetch(TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            client_id: requireEnv('GOOGLE_CLIENT_ID'),
            client_secret: requireEnv('GOOGLE_CLIENT_SECRET'),
            refresh_token: refreshToken,
            grant_type: 'refresh_token',
        }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.access_token ?? null;
}

async function findOrCreateCalendar(accessToken: string, existingId: string | null): Promise<string | null> {
    if (existingId) return existingId;
    const res = await fetch(`${CALENDAR_API}/calendars`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ summary: NEXO_CALENDAR_NAME }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.id ?? null;
}

function nextDayISO(dateISO: string): string {
    const [y, m, d] = dateISO.split('-').map(Number);
    const dt = new Date(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + 1);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export async function createGoogleCalendarEvent(params: {
    refreshToken: string;
    existingCalendarId: string | null;
    title: string;
    description: string;
    date: string; // YYYY-MM-DD
    monthly: boolean;
}): Promise<{ calendarId: string } | { error: string }> {
    const accessToken = await getAccessToken(params.refreshToken);
    if (!accessToken) return { error: 'No se pudo conectar con Google — vuelve a vincular tu cuenta en Configuración.' };

    const calendarId = await findOrCreateCalendar(accessToken, params.existingCalendarId);
    if (!calendarId) return { error: `No se pudo crear el calendario "${NEXO_CALENDAR_NAME}".` };

    const res = await fetch(`${CALENDAR_API}/calendars/${encodeURIComponent(calendarId)}/events`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            summary: params.title,
            description: params.description,
            // Evento de día completo: end.date es EXCLUSIVO en la API de
            // Google, tiene que ser el día siguiente al de inicio.
            start: { date: params.date },
            end: { date: nextDayISO(params.date) },
            recurrence: params.monthly ? ['RRULE:FREQ=MONTHLY'] : undefined,
        }),
    });
    if (!res.ok) return { error: 'Google rechazó la creación del evento.' };
    return { calendarId };
}
