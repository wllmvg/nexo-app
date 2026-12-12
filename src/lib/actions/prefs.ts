'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { parsePrefs, type Prefs } from '@/lib/prefs';
import { ALL_CATEGORIES, TRANSFER_CATEGORY } from '@/lib/categories';
import { parseAmount, parseDate } from '@/lib/csv';

type Result = { error?: string };
const MISSING_SQL = 'Falta ejecutar supabase/prefs.sql en Supabase.';

async function session() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return { supabase, user };
}

async function readPrefs() {
    const { supabase, user } = await session();
    if (!user) return null;
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    return { supabase, user, prefs: parsePrefs(data?.prefs) };
}

export async function savePrefs(patch: Partial<Prefs>): Promise<Result> {
    const current = await readPrefs();
    if (!current) return { error: 'Tu sesión expiró. Vuelve a entrar.' };
    const prefs = parsePrefs({ ...current.prefs, ...patch });
    const { error } = await current.supabase.from('profiles').update({ prefs }).eq('id', current.user.id);
    if (error) return { error: error.message.includes('prefs') ? MISSING_SQL : error.message };

    revalidatePath('/', 'layout');
    return {};
}

export async function addCategory(name: string, type: 'gasto' | 'ingreso', subs?: string[]): Promise<Result> {
    const clean = name.trim().slice(0, 30);
    const current = await readPrefs();
    if (!current) return { error: 'Tu sesión expiró. Vuelve a entrar.' };
    const taken = [...Object.keys(ALL_CATEGORIES), ...current.prefs.customCategories.map((c) => c.name), TRANSFER_CATEGORY];
    if (clean.length < 2) return { error: 'Escribe un nombre.' };
    if (taken.some((c) => c.toLowerCase() === clean.toLowerCase())) return { error: 'Ya existe una categoría con ese nombre.' };
    return savePrefs({ customCategories: [...current.prefs.customCategories, { name: clean, type, subs }] });
}

// Renombrar = crear la nueva, mover lo tuyo y ocultar la anterior si venía con la app.
export async function renameCategory(from: string, to: string, type: 'gasto' | 'ingreso'): Promise<Result> {
    // La nueva hereda las subcategorías, para no perderlas al editar movimientos viejos.
    const before = await readPrefs();
    const subs = ALL_CATEGORIES[from] ?? before?.prefs.customCategories.find((c) => c.name === from)?.subs;
    const added = await addCategory(to, type, subs);
    if (added.error) return added;
    const current = await readPrefs();
    if (!current) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    for (const table of ['transactions', 'budgets', 'payment_reminders'] as const) {
        const { error } = await current.supabase.from(table).update({ category: to.trim().slice(0, 30) }).eq('profile_id', current.user.id).eq('category', from);
        if (error) return { error: error.message };
    }
    const builtin = from in ALL_CATEGORIES;
    return savePrefs({
        customCategories: current.prefs.customCategories.filter((c) => c.name !== from),
        hiddenCategories: builtin ? Array.from(new Set([...current.prefs.hiddenCategories, from])) : current.prefs.hiddenCategories,
    });
}

export async function setStartPage(path: string): Promise<void> {
    const allowed = ['/dashboard', '/transacciones', '/presupuestos'];
    cookies().set('startPage', allowed.includes(path) ? path : '/dashboard', { maxAge: 60 * 60 * 24 * 365, path: '/', sameSite: 'lax' });
}

export async function importTransactions(accountId: string, rows: { date: string; description: string; amount: string }[]): Promise<Result & { count?: number }> {
    const { supabase, user } = await session();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };
    if (rows.length === 0 || rows.length > 500) return { error: 'Sube entre 1 y 500 movimientos por archivo.' };
    const { data: account } = await supabase.from('accounts').select('id').eq('id', accountId).eq('profile_id', user.id).maybeSingle();
    if (!account) return { error: 'Elige una cuenta tuya.' };

    const inserts = [];
    for (const [i, row] of rows.entries()) {
        const date = parseDate(row.date);
        const amount = parseAmount(row.amount);
        if (!date || !amount) return { error: `La fila ${i + 2} no tiene una fecha o un monto válido. No se importó nada.` };
        inserts.push({
            profile_id: user.id,
            account_id: accountId,
            type: amount < 0 ? ('gasto' as const) : ('ingreso' as const),
            category: amount < 0 ? 'Otro' : 'Otro ingreso',
            subcategory: amount < 0 ? 'General' : 'Otro',
            amount,
            date,
            time: '12:00',
            description: row.description.trim().slice(0, 200),
            tags: ['importado'],
        });
    }
    const { error } = await supabase.from('transactions').insert(inserts);
    if (error) return { error: error.message };
    revalidatePath('/', 'layout');
    return { count: inserts.length };
}

export async function deleteAccount(password: string): Promise<Result> {
    const { supabase, user } = await session();
    if (!user?.email) return { error: 'Tu sesión expiró. Vuelve a entrar.' };
    const { error: wrong } = await supabase.auth.signInWithPassword({ email: user.email, password });
    if (wrong) return { error: 'La contraseña no es correcta.' };

    const { error } = await supabase.rpc('delete_my_account' as never);
    if (error) return { error: error.message.includes('delete_my_account') ? MISSING_SQL : error.message };
    await supabase.auth.signOut({ scope: 'local' });
    redirect('/login');
}
