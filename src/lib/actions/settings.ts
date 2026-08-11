'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { Theme } from '@/lib/database.types';

export type ActionState = { error: string } | null;

// El tema y la moneda afectan a TODA la app (Sidebar, Topbar, y cualquier
// fmt() en cualquier página) — se revalida explícitamente cada ruta ya
// construida, siguiendo el mismo patrón que el resto de las acciones (nunca
// un comodín) para que quede claro qué se está invalidando.
function revalidateAll() {
    for (const path of [
        '/dashboard', '/cuentas', '/transacciones', '/presupuestos', '/deudas',
        '/metas', '/gastos-compartidos', '/reportes', '/tendencias', '/configuracion',
    ]) {
        revalidatePath(path);
    }
}

export async function updateProfileInfo(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const name = String(formData.get('name') ?? '').trim();
    const mark = String(formData.get('mark') ?? '👤');
    const appName = String(formData.get('appName') ?? '').trim();

    if (!name || !appName) return { error: 'Completa el nombre y el nombre de la app.' };

    const { error } = await supabase.from('profiles').update({ name, mark, app_name: appName }).eq('id', user.id);
    if (error) return { error: error.message };

    revalidateAll();
    return null;
}

export async function updateTheme(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const theme = String(formData.get('theme') ?? 'sylveon') as Theme;
    const customPrimaryRaw = String(formData.get('customPrimary') ?? '');
    const customPrimary = customPrimaryRaw || null;

    const { error } = await supabase
        .from('profiles')
        .update({ theme, custom_primary: customPrimary })
        .eq('id', user.id);
    if (error) return { error: error.message };

    revalidateAll();
    return null;
}

export async function updateCurrency(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const symbol = String(formData.get('symbol') ?? '$').trim() || '$';
    const decimalsRaw = String(formData.get('decimals') ?? '2');
    const decimals = decimalsRaw === '0' ? 0 : 2;

    const { error } = await supabase
        .from('profiles')
        .update({ currency_symbol: symbol, currency_decimals: decimals })
        .eq('id', user.id);
    if (error) return { error: error.message };

    revalidateAll();
    return null;
}

// Para quien creó su cuenta como "Personal" y quiere vincularse después — el
// mismo código que se pide en el signup, pero desde Configuración. Solo
// mueve el household_id de ESTE perfil; las cuentas/transacciones (privadas,
// por profile_id) no se tocan.
export async function joinHousehold(_prevState: ActionState, formData: FormData): Promise<ActionState> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const inviteCode = String(formData.get('inviteCode') ?? '').trim().toUpperCase();
    if (!inviteCode) return { error: 'Ingresa un código de invitación.' };

    const { data: profile } = await supabase.from('profiles').select('household_id').eq('id', user.id).single();
    if (!profile) return { error: 'No se pudo determinar tu perfil.' };

    const { data: status } = await supabase
        .from('household_status')
        .select('linked')
        .eq('household_id', profile.household_id)
        .maybeSingle();
    if (status?.linked) return { error: 'Ya estás vinculado con alguien — desvincúlate primero.' };

    const { data: foundId, error: findError } = await supabase.rpc('find_household_by_invite_code', { code: inviteCode });
    if (findError || !foundId) return { error: 'Ese código de invitación no existe. Revísalo con tu pareja.' };
    if (foundId === profile.household_id) return { error: 'Ese ya es tu propio código.' };

    const { error } = await supabase.from('profiles').update({ household_id: foundId }).eq('id', user.id);
    if (error) return { error: error.message };

    revalidateAll();
    return null;
}

// Desvincularse: te vas a un hogar nuevo, propio — el que dejas sigue
// existiendo con tu (ex)pareja adentro. household_id nunca puede quedar en
// null (la columna es not null), así que "desvincular" es literalmente
// "múdate a un hogar recién creado", igual que crear cuenta como Personal.
export async function unlinkHousehold(): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    const { data: created, error: createError } = await supabase.rpc('create_household_with_invite');
    if (createError || !created || created.length === 0) return { error: 'No se pudo crear tu nuevo hogar.' };

    const { error } = await supabase.from('profiles').update({ household_id: created[0].id }).eq('id', user.id);
    if (error) return { error: error.message };

    revalidateAll();
    return {};
}