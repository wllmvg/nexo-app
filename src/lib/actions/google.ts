'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createGoogleCalendarEvent } from '@/lib/google-calendar';
import { decryptToken } from '@/lib/crypto';

export async function disconnectGoogleCalendar(): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { error } = await supabase
        .from('profiles')
        .update({ google_refresh_token: null, google_calendar_id: null })
        .eq('id', user.id);
    if (error) return { error: error.message };

    revalidatePath('/configuracion');
    return {};
}

// Genérico a propósito - lo usan tanto Pagos recurrentes (evento mensual)
// como Deudas (evento único en la próxima cuota) sin duplicar la llamada a
// Google en dos sitios.
export async function addToGoogleCalendar(input: {
    title: string;
    description: string;
    date: string; // YYYY-MM-DD
    monthly: boolean;
}): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { data: profile } = await supabase
        .from('profiles')
        .select('google_refresh_token, google_calendar_id')
        .eq('id', user.id)
        .single();
    if (!profile?.google_refresh_token) return { error: 'Conecta tu Google Calendar primero, en Configuración.' };

    let refreshToken: string;
    try {
        refreshToken = decryptToken(profile.google_refresh_token);
    } catch {
        // Token guardado antes de cifrar los tokens, o corrupto - no hay
        // forma de recuperarlo, hay que volver a vincular.
        return { error: 'Tu conexión con Google quedó desactualizada - vuelve a conectarla en Configuración.' };
    }

    const result = await createGoogleCalendarEvent({
        refreshToken,
        existingCalendarId: profile.google_calendar_id,
        title: input.title,
        description: input.description,
        date: input.date,
        monthly: input.monthly,
    });
    if ('error' in result) return result;

    // Primera vez que se crea el calendario "Nexo - Pagos" - se guarda el id
    // para reusarlo, así los próximos eventos van todos al mismo lugar.
    if (result.calendarId !== profile.google_calendar_id) {
        await supabase.from('profiles').update({ google_calendar_id: result.calendarId }).eq('id', user.id);
    }
    return {};
}
