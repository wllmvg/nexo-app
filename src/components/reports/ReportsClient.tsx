'use client';

import { useRouter } from 'next/navigation';
import { monthLabel, shiftMonth } from '@/lib/reports-utils';
import { currentPeriod } from '@/lib/period';
import { usePrefs } from '@/components/shared/PrefsProvider';
import { formatCurrency } from '@/lib/format';
import { ChevronLeftIcon, ChevronRightIcon, EmojiOrIcon, CATEGORY_ICON_MAP, ACCOUNT_ICON_MAP } from '@/components/icons';
import type { Profile } from '@/lib/database.types';
import type { ReportData } from '@/lib/data/reports';

// Las categorías que sigan después de estas comparten el gris; en la leyenda salen todas.
const SLICE_COLORS = ['#5b7cfa', '#e8772e', '#2a9d73', '#b55fd0', '#c79a1e'];
const sliceColor = (i: number) => SLICE_COLORS[i] ?? '#8a90a2';

export function ReportsClient({ data, profile, month }: { data: ReportData; profile: Profile; month: string }) {
    const router = useRouter();
    const fmt = (n: number) => formatCurrency(n, profile);
    const { monthStartDay } = usePrefs();
    const isCurrentMonth = month >= currentPeriod(monthStartDay);

    // Con montos exactos (no con los % redondeados) para que la dona cierre.
    let acc = 0;
    const slices = data.byCategory
        .map((c, i) => {
            const from = acc;
            acc += (c.amount / data.expenses) * 100;
            return `${sliceColor(i)} ${from}% ${acc}%`;
        })
        .join(', ');

    function goTo(newMonth: string) {
        router.push(`/reportes?month=${newMonth}`);
    }

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Reportes</h1>
                    <p className="text-sm capitalize text-text-soft">{monthLabel(month)}{monthStartDay > 1 && ` (desde el día ${monthStartDay})`}</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => goTo(shiftMonth(month, -1))}
                        aria-label="Mes anterior"
                        className="rounded-sm border border-border bg-surface-alt px-3 py-2 text-sm font-bold"
                    >
                        <ChevronLeftIcon />
                    </button>
                    <button
                        onClick={() => goTo(shiftMonth(month, 1))}
                        aria-label="Mes siguiente"
                        disabled={isCurrentMonth}
                        className="rounded-sm border border-border bg-surface-alt px-3 py-2 text-sm font-bold disabled:opacity-35"
                    >
                        <ChevronRightIcon />
                    </button>
                </div>
            </div>

            <div className="mb-4 rounded-[20px] bg-primary p-5 text-surface shadow">
                <div className="font-bold">{data.net >= 0 ? 'Este mes te quedaron' : 'Este mes gastaste de más'}</div>
                <div className="font-display text-4xl font-extrabold tracking-tight">{fmt(Math.abs(data.net))}</div>
                {data.income > 0 && <div className="text-xs">Tasa de ahorro: {data.savingsRate}%</div>}
            </div>

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
                <div className="rounded bg-surface border border-border p-5 shadow">
                    <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-text-soft">Gasto por categoría</h3>
                    {data.byCategory.length === 0 ? (
                        <p className="text-sm text-text-soft">Sin gastos este mes.</p>
                    ) : (
                        <>
                            <div className="mx-auto mb-4 grid h-52 w-52 place-items-center rounded-full" style={{ background: `conic-gradient(${slices})` }} aria-hidden="true">
                                <div className="grid h-36 w-36 place-content-center rounded-full bg-surface text-center">
                                    <span className="text-xs text-text-soft">Gastaste</span>
                                    <b className="font-mono text-lg">{fmt(data.expenses)}</b>
                                </div>
                            </div>
                            <ul className="flex flex-col gap-2">
                                {data.byCategory.map((c, i) => (
                                    <li key={c.category} className="flex items-center justify-between gap-3 text-sm">
                                        <span className="flex min-w-0 items-center gap-2">
                                            <span className="h-3 w-3 shrink-0 rounded-[4px]" style={{ background: sliceColor(i) }} />
                                            <EmojiOrIcon value={c.category} map={CATEGORY_ICON_MAP} className="h-3.5 w-3.5 shrink-0" />
                                            <span className="truncate">{c.category}</span>
                                        </span>
                                        <span className="shrink-0 font-mono">
                                            <b>{fmt(c.amount)}</b> <span className="text-xs text-text-soft">{c.pct}%</span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>

                <div className="flex min-w-0 flex-col gap-4">
                    <div className="space-y-3 rounded bg-surface border border-border p-5 shadow">
                        {[
                            { label: 'Entró', value: data.income, color: 'bg-positive' },
                            { label: 'Salió', value: data.expenses, color: 'bg-negative' },
                        ].map((r) => (
                            <div key={r.label}>
                                <div className="mb-1 flex justify-between text-sm">
                                    <span className="font-semibold">{r.label}</span>
                                    <b className="font-mono">{fmt(r.value)}</b>
                                </div>
                                <div className="h-2.5 overflow-hidden rounded-full bg-surface-alt">
                                    <div className={`h-full rounded-full ${r.color}`} style={{ width: `${(r.value / Math.max(data.income, data.expenses, 1)) * 100}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="rounded bg-surface border border-border p-5 shadow">
                        <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-text-soft">Gasto por cuenta</h3>
                        {data.byAccount.length === 0 && <p className="text-sm text-text-soft">Sin gastos este mes.</p>}
                        <div className="flex flex-col gap-2.5">
                            {data.byAccount.map((a) => (
                                <div key={a.accountId}>
                                    <div className="mb-1 flex justify-between text-xs">
                                        <span className="flex items-center gap-1.5"><EmojiOrIcon value={a.accountIcon} map={ACCOUNT_ICON_MAP} className="h-3.5 w-3.5 shrink-0" /> {a.accountName}</span>
                                        <span className="font-mono text-text-soft">{fmt(a.amount)} · {a.pct}%</span>
                                    </div>
                                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-alt">
                                        <div className="h-full rounded-full bg-accent" style={{ width: `${a.pct}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                <div className="rounded bg-surface border border-border p-5 shadow">
                    <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-text-soft">Presupuestos del mes</h3>
                    {data.budgets.length === 0 && (
                        <p className="text-sm text-text-soft">No tienes presupuestos mensuales configurados.</p>
                    )}
                    <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                        {data.budgets.map((b) => {
                            const pct = Math.min(100, Math.round((b.spent / b.limit) * 100));
                            const barColor = pct >= 100 ? 'bg-negative' : pct >= 80 ? 'bg-warning' : 'bg-positive';
                            return (
                                <div key={b.id}>
                                    <div className="mb-1 flex justify-between text-xs">
                                        <span className="flex items-center gap-1.5"><EmojiOrIcon value={b.category} map={CATEGORY_ICON_MAP} className="h-3.5 w-3.5 shrink-0" /> {b.name}</span>
                                        <span className="font-mono text-text-soft">{fmt(b.spent)} / {fmt(b.limit)}</span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-surface-alt">
                                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="overflow-hidden rounded border border-border bg-surface shadow">
                    <div className="border-b border-border px-5 py-4">
                    <h3 className="text-[13px] font-semibold uppercase tracking-wide text-text-soft">Cuotas de deuda pagadas este mes</h3>
                    </div>
                    {data.paidInstallments.length === 0 ? (
                        <p className="p-5 text-center text-sm text-text-soft">No pagaste cuotas de deuda este mes.</p>
                    ) : (
                        data.paidInstallments.map((i, idx) => (
                            <div key={idx} className="flex items-center justify-between border-b border-border px-5 py-3 last:border-b-0">
                                <div>
                                    <div className="text-sm font-semibold">{i.debtTitle}</div>
                                    <div className="text-xs text-text-soft">
                                        Cuota {i.number} · {i.date.split('-').reverse().join('/')}
                                    </div>
                                </div>
                                <div className="font-mono text-sm font-bold text-negative">{fmt(-i.amount)}</div>
                            </div>
                        ))
                    )}
                </div>
                </div>
            </div>
        </div>
    );
}