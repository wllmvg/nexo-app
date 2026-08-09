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