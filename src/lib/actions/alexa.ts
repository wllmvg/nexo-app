'use server';

import { createHash, randomBytes } from 'crypto';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

// La clave se muestra UNA sola vez; en la base queda solo su SHA-256 (ver
// alexa_perfil en supabase/schema.sql). Generar otra invalida la anterior.
export async function generateAlexaToken(): Promise<{ token?: string; error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const token = randomBytes(32).toString('base64url');
    const hash = createHash('sha256').update(token).digest('hex');
    const { error } = await supabase.from('profiles').update({ alexa_token_hash: hash }).eq('id', user.id);
    if (error) return { error: error.message };

    revalidatePath('/configuracion');
    return { token };
}

export async function revokeAlexaToken(): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { error } = await supabase.from('profiles').update({ alexa_token_hash: null }).eq('id', user.id);
    if (error) return { error: error.message };

    revalidatePath('/configuracion');
    return {};
}
