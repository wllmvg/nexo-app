import { createClient } from '@/lib/supabase/server';
import type { Envelope } from '@/lib/database.types';

export async function getEnvelopes(profileId: string): Promise<Envelope[]> {
    const supabase = createClient();
    const { data } = await supabase.from('envelopes').select('*').eq('profile_id', profileId).order('created_at');
    return data ?? [];
}

// Lo que hay que restarle a la suma de saldos positivos de las cuentas para
// obtener "Tienes" de verdad (dinero disponible, sin lo apartado).
export async function getEnvelopesTotalBalance(profileId: string): Promise<number> {
    const envelopes = await getEnvelopes(profileId);
    return envelopes.reduce((s, e) => s + Number(e.balance), 0);
}