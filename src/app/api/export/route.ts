import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { toCsv } from '@/lib/csv';

export const dynamic = 'force-dynamic';

// Solo lo propio: se filtra por profile_id además de RLS. El perfil no se
// exporta para no sacar los tokens de Google y Alexa.
const OWN = ['accounts', 'transactions', 'budgets', 'envelopes', 'debts', 'loans', 'income_sources', 'goal_contributions', 'payment_reminders'];

export async function GET(request: NextRequest) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Tu sesión expiró.' }, { status: 401 });

    // Supabase entrega máximo 1000 filas por consulta.
    async function all(table: string, column: string, values: string[]) {
        const rows: Record<string, unknown>[] = [];
        for (let from = 0; values.length > 0; from += 1000) {
            const { data, error } = await supabase.from(table as 'accounts').select('*').in(column, values).order('id').range(from, from + 999);
            if (error) throw new Error(error.message);
            rows.push(...((data ?? []) as unknown as Record<string, unknown>[]));
            if ((data?.length ?? 0) < 1000) break;
        }
        return rows;
    }

    const today = new Date().toISOString().slice(0, 10);
    const file = (body: string, name: string, type: string) =>
        new NextResponse(body, { headers: { 'Content-Type': `${type}; charset=utf-8`, 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store' } });

    if (request.nextUrl.searchParams.get('type') !== 'json') {
        const [txs, accounts] = await Promise.all([all('transactions', 'profile_id', [user.id]), all('accounts', 'profile_id', [user.id])]);
        const names = new Map(accounts.map((a) => [a.id, a.name]));
        const rows = txs
            .sort((a, b) => String(b.date).localeCompare(String(a.date)))
            .map((t) => [t.date, t.time, t.type, t.category, t.subcategory, t.description, names.get(t.account_id) ?? '', Number(t.amount)]);
        return file(toCsv([['Fecha', 'Hora', 'Tipo', 'Categoría', 'Subcategoría', 'Descripción', 'Cuenta', 'Monto'], ...rows]), `nexo-movimientos-${today}.csv`, 'text/csv');
    }

    const backup: Record<string, unknown[]> = {};
    for (const table of OWN) backup[table] = await all(table, 'profile_id', [user.id]);
    backup.debt_installments = await all('debt_installments', 'debt_id', (backup.debts as { id: string }[]).map((d) => d.id));
    const { data: profile } = await supabase.from('profiles').select('household_id').eq('id', user.id).single();
    if (profile) {
        backup.goals = await all('goals', 'household_id', [profile.household_id]);
        const shared = await all('payment_reminders', 'household_id', [profile.household_id]);
        backup.payment_reminders = [...(backup.payment_reminders ?? []), ...shared];
    }
    return file(JSON.stringify(backup, null, 2), `nexo-copia-${today}.json`, 'application/json');
}
