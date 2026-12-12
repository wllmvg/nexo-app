import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { createClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/format';
import { cardGradient } from '@/lib/card-style';
import { currentStatement, installment, installmentsOf, payDate, statementMonth } from '@/lib/card-installments';

const fmtDate = (d: Date) => d.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
const parse = (d: string) => new Date(`${d}T00:00:00`);

export default async function CardPage({ params }: { params: { id: string } }) {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;
    const supabase = createClient();
    const [{ data: card }, { data: txs }] = await Promise.all([
        supabase.from('accounts').select('*').eq('id', params.id).eq('profile_id', profile.id).eq('type', 'credito').maybeSingle(),
        supabase.from('transactions').select('*').eq('account_id', params.id).eq('profile_id', profile.id)
            .order('date', { ascending: false }).order('time', { ascending: false }),
    ]);
    if (!card) notFound();

    const fmt = (n: number) => formatCurrency(n, profile);
    const rate = Number(card.monthly_rate ?? 0);
    const dates = card.cut_day && card.pay_day ? { cut: card.cut_day, pay: card.pay_day } : null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const now = dates ? currentStatement(today, dates.cut, dates.pay) : 0;

    const purchases = (txs ?? []).filter((t) => t.type === 'gasto').map((t) => {
        const amount = Math.abs(Number(t.amount));
        const n = installmentsOf(t.tags);
        const first = dates ? statementMonth(parse(t.date), dates.cut) : 0;
        const k = dates ? now - first + 1 : 1; // cuota que toca en el corte actual
        const done = !!dates && k > n;
        const shown = Math.min(Math.max(k, 1), n);
        return { t, amount, n, k, done, first, cuota: installment(amount, n, shown, rate), shown };
    });
    const payments = (txs ?? []).filter((t) => t.type === 'ingreso');
    const due = dates ? purchases.filter((p) => p.k >= 1 && !p.done).reduce((s, p) => s + p.cuota.total, 0) : 0;
    const used = Math.abs(Number(card.balance));
    const box = 'rounded border border-border bg-surface p-4 shadow';

    return (
        <div className="max-w-3xl">
            <Link href="/tarjetas" className="mb-3 inline-block text-sm font-semibold text-primary">Volver a Tarjetas</Link>

            <div className="mb-4 rounded-[20px] p-5 text-white shadow" style={{ background: cardGradient(card.color) }}>
                <h1 className="font-display text-xl font-bold">{card.name}</h1>
                <div className="mt-3 text-sm opacity-90">Debes</div>
                <div className="font-mono text-3xl font-bold">{fmt(used)}</div>
                {card.credit_limit ? <div className="mt-1 text-sm opacity-90">Cupo disponible: {fmt(card.credit_limit - used)} de {fmt(card.credit_limit)}</div> : null}
            </div>

            {dates ? (
                <div className={`${box} mb-4 flex flex-wrap items-baseline justify-between gap-2`}>
                    <div>
                        <div className="font-bold">Cuotas de este corte</div>
                        <div className="text-sm text-text-soft">Paga antes del {fmtDate(payDate(now, dates.cut, dates.pay))} · corte el día {dates.cut}</div>
                    </div>
                    <div className="font-mono text-2xl font-bold text-negative">{fmt(due)}</div>
                </div>
            ) : (
                <p className={`${box} mb-4 text-sm text-text-soft`}>
                    Para saber qué cuota toca y hasta cuándo pagar, edita la tarjeta (icono del lápiz en Tarjetas) y pon el día de corte y el de pago.
                </p>
            )}

            <h2 className="mb-2 font-display text-lg font-semibold">Compras</h2>
            {purchases.length === 0 ? (
                <p className={`${box} text-sm text-text-soft`}>Aún no hay compras con esta tarjeta.</p>
            ) : (
                <ul className={`${box} divide-y divide-border py-0`}>
                    {purchases.map((p) => (
                        <li key={p.t.id} className="flex items-start justify-between gap-3 py-3">
                            <div className="min-w-0">
                                <div className="truncate font-semibold">{p.t.description || p.t.subcategory || p.t.category}</div>
                                <div className="text-xs text-text-soft">{fmtDate(parse(p.t.date))} · total {fmt(p.amount)}</div>
                                <div className="text-xs font-semibold text-primary">
                                    {p.done ? `Terminada (${p.n} de ${p.n})`
                                        : dates && p.k < 1 ? `Primera de ${p.n}: se paga el ${fmtDate(payDate(p.first, dates.cut, dates.pay))}`
                                        : dates ? `Cuota ${p.shown} de ${p.n}`
                                        : p.n > 1 ? `A ${p.n} cuotas` : 'A 1 cuota'}
                                </div>
                            </div>
                            {!p.done && (
                                <div className="shrink-0 text-right">
                                    <div className="font-mono font-bold">{fmt(p.cuota.total)}</div>
                                    {p.cuota.interest > 0 && <div className="text-xs text-text-soft">interés {fmt(p.cuota.interest)}</div>}
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {payments.length > 0 && (
                <>
                    <h2 className="mb-2 mt-5 font-display text-lg font-semibold">Pagos a la tarjeta</h2>
                    <ul className={`${box} divide-y divide-border py-0`}>
                        {payments.map((t) => (
                            <li key={t.id} className="flex justify-between gap-3 py-3">
                                <div>
                                    <div className="font-semibold">{t.description || t.category}</div>
                                    <div className="text-xs text-text-soft">{fmtDate(parse(t.date))}</div>
                                </div>
                                <div className="font-mono font-bold text-positive">{fmt(Number(t.amount))}</div>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    );
}
