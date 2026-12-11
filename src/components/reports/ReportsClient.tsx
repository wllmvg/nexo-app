'use client';

import { useRouter } from 'next/navigation';
import { currentMonthStr, monthLabel, shiftMonth } from '@/lib/reports-utils';
import { formatCurrency } from '@/lib/format';
import { ChevronLeftIcon, ChevronRightIcon, EmojiOrIcon, CATEGORY_ICON_MAP, ACCOUNT_ICON_MAP } from '@/components/icons';
import type { Profile } from '@/lib/database.types';
import type { ReportData } from '@/lib/data/reports';

export function ReportsClient({ data, profile, month }: { data: ReportData; profile: Profile; month: string }) {
    const router = useRouter();
    const fmt = (n: number) => formatCurrency(n, profile);
    const isCurrentMonth = month >= currentMonthStr();

    function goTo(newMonth: string) {
        router.push(`/reportes?month=${newMonth}`);
    }

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Reportes</h1>
                    <p className="text-sm capitalize text-text-soft">{monthLabel(month)}</p>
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

            <div className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded bg-surface border border-border p-4 shadow">
                    <div className="mb-1 text-[11px] font-semibold uppercase text-text-soft">Ingresos</div>
                    <div className="font-mono text-lg font-bold text-positive">{fmt(data.income)}</div>
                </div>
                <div className="rounded bg-surface border border-border p-4 shadow">
                    <div className="mb-1 text-[11px] font-semibold uppercase text-text-soft">Gastos</div>
                    <div className="font-mono text-lg font-bold text-negative">{fmt(data.expenses)}</div>
                </div>
                <div className="rounded bg-surface border border-border p-4 shadow">
                    <div className="mb-1 text-[11px] font-semibold uppercase text-text-soft">Ahorro neto</div>
                    <div className="font-mono text-lg font-bold">{fmt(data.net)}</div>
                </div>
                <div className="rounded bg-surface border border-border p-4 shadow">
                    <div className="mb-1 text-[11px] font-semibold uppercase text-text-soft">Tasa de ahorro</div>
                    <div className="font-mono text-lg font-bold">{data.savingsRate}%</div>
                </div>
            </div>

            <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded bg-surface border border-border p-5 shadow">
                    <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-text-soft">Gasto por categoría</h3>
                    {data.byCategory.length === 0 && <p className="text-sm text-text-soft">Sin gastos este mes.</p>}
                    <div className="flex flex-col gap-2.5">
                        {data.byCategory.map((c) => (
                            <div key={c.category}>
                                <div className="mb-1 flex justify-between text-xs">
                                    <span className="flex items-center gap-1.5"><EmojiOrIcon value={c.category} map={CATEGORY_ICON_MAP} className="h-3.5 w-3.5 shrink-0" /> {c.category}</span>
                                    <span className="font-mono text-text-soft">{fmt(c.amount)} · {c.pct}%</span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-surface-alt">
                                    <div className="h-full rounded-full bg-primary" style={{ width: `${c.pct}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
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
            </div>

            <div className="mb-5 rounded bg-surface border border-border p-5 shadow">
                <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-text-soft">Presupuestos del mes</h3>
                {data.budgets.length === 0 && (
                    <p className="text-sm text-text-soft">No tienes presupuestos mensuales configurados.</p>
                )}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
    );
}