import { createClient } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { parsePrefs } from '@/lib/prefs';
import { formatCurrency } from '@/lib/format';
import { TRANSFER_CATEGORY } from '@/lib/categories';

export const dynamic = 'force-dynamic';

// Resumen semanal por correo. Lo llama el cron de Vercel (vercel.json). Queda
// apagado hasta configurar CRON_SECRET, SUPABASE_SERVICE_ROLE_KEY,
// RESEND_API_KEY y EMAIL_FROM.
export async function GET(request: NextRequest) {
    const { CRON_SECRET, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, EMAIL_FROM, NEXT_PUBLIC_SUPABASE_URL } = process.env;
    if (!CRON_SECRET || !SUPABASE_SERVICE_ROLE_KEY || !RESEND_API_KEY || !EMAIL_FROM) {
        return NextResponse.json({ error: 'El correo semanal no está configurado.' }, { status: 503 });
    }
    if (request.headers.get('authorization') !== `Bearer ${CRON_SECRET}`) {
        return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    // Esta llave se salta RLS: cada consulta filtra por el perfil.
    const admin = createClient(NEXT_PUBLIC_SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
    const { data: profiles, error } = await admin.from('profiles').select('id, currency_symbol, currency_decimals, prefs').eq('prefs->>weeklyEmail', 'true');
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const since = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
    let sent = 0;
    for (const p of profiles ?? []) {
        if (!parsePrefs(p.prefs).weeklyEmail) continue;
        const [{ data: auth }, { data: txs }] = await Promise.all([
            admin.auth.admin.getUserById(p.id),
            admin.from('transactions').select('type, amount').eq('profile_id', p.id).neq('category', TRANSFER_CATEGORY).gte('date', since),
        ]);
        const email = auth?.user?.email;
        if (!email) continue;
        const total = (type: string) => (txs ?? []).filter((t) => t.type === type).reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
        const fmt = (n: number) => formatCurrency(n, p);
        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                from: EMAIL_FROM,
                to: email,
                subject: 'Tu semana en Nexo',
                text: `Últimos 7 días\n\nEntró: ${fmt(total('ingreso'))}\nSalió: ${fmt(total('gasto'))}\n\nPuedes apagar este correo en Configuración > Avisos.`,
            }),
        });
        if (res.ok) sent++;
    }
    return NextResponse.json({ sent });
}
