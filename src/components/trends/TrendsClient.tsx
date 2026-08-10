'use client';

import { useState } from 'react';
import { topTransactionsForMonth, countForMonth } from '@/lib/trends-utils';
import { formatCurrency } from '@/lib/format';
import { EmojiOrIcon, CATEGORY_ICON_MAP } from '@/components/icons';
import type { Profile, Transaction, TxType } from '@/lib/database.types';
import type { MonthTrend } from '@/lib/data/trends';

const MONTH_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTH_NAMES = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function monthShortLabel(monthStr: string): string {
    const [, m] = monthStr.split('-').map(Number);
    return MONTH_SHORT[(m ?? 1) - 1] ?? '';
}
function monthFullLabel(monthStr: string): string {
    const [y, m] = monthStr.split('-').map(Number);
    return `${MONTH_NAMES[(m ?? 1) - 1] ?? ''} ${y ?? ''}`;
}

type Hover = { month: string; type: TxType } | null;

export function TrendsClient({
    trends,
    transactions,
    profile,
}: {
    trends: MonthTrend[];
    transactions: Transaction[];
    profile: Profile;
}) {
    const [hover, setHover] = useState<Hover>(null);
    const fmt = (n: number) => formatCurrency(n, profile);

    const maxVal = Math.max(1, ...trends.flatMap((t) => [t.income, t.expenses]));

    const hoverTrend = hover ? trends.find((t) => t.month === hover.month) : undefined;
    const hoverTotal = hover ? (hover.type === 'ingreso' ? hoverTrend?.income : hoverTrend?.expenses) ?? 0 : 0;
    const hoverList = hover ? topTransactionsForMonth(transactions, hover.month, hover.type) : [];
    const hoverCount = hover ? countForMonth(transactions, hover.month, hover.type) : 0;

    return (
        <div>
            <div className="mb-6">
                <h1 className="font-display text-2xl font-semibold">Tendencias</h1>
                <p className="text-sm text-text-soft">Ingresos y gastos de los últimos 6 meses</p>
            </div>

            <div className="relative mb-3 rounded bg-surface border border-border p-5 shadow">
                <div className="flex h-48 items-end justify-around gap-2">
                    {trends.map((t) => {
                        const hInc = Math.max(2, Math.round((t.income / maxVal) * 100));
                        const hOut = Math.max(2, Math.round((t.expenses / maxVal) * 100));
                        return (
                            <div key={t.month} className="flex flex-1 flex-col items-center gap-1.5">
                                <div className="flex h-40 items-end gap-1">
                                    <div
                                        className="w-4 cursor-pointer rounded-t bg-positive transition-opacity hover:opacity-80"
                                        style={{ height: `${hInc}%` }}
                                        onMouseEnter={() => setHover({ month: t.month, type: 'ingreso' })}
                                        onMouseLeave={() => setHover(null)}
                                    />
                                    <div
                                        className="w-4 cursor-pointer rounded-t bg-negative transition-opacity hover:opacity-80"
                                        style={{ height: `${hOut}%` }}
                                        onMouseEnter={() => setHover({ month: t.month, type: 'gasto' })}
                                        onMouseLeave={() => setHover(null)}
                                    />
                                </div>
                                <div className="text-[10.5px] font-semibold capitalize text-text-soft">{monthShortLabel(t.month)}</div>
                            </div>
                        );
                    })}
                </div>

                {hover && (
                    <div className="absolute left-1/2 top-2 z-10 w-56 -translate-x-1/2 rounded-sm border border-border bg-surface p-3 text-xs shadow-lg">
                        <div className="mb-1 font-semibold capitalize">{monthFullLabel(hover.month)}</div>
                        <div className={`mb-2 font-mono font-bold ${hover.type === 'ingreso' ? 'text-positive' : 'text-negative'}`}>
                            {hover.type === 'ingreso' ? 'Ingresos' : 'Gastos'} {fmt(hoverTotal)}
                        </div>
                        {hoverList.length > 0 ? (
                            <div className="flex flex-col gap-1">
                                {hoverList.map((tx) => (
                                    <div key={tx.id} className="flex justify-between text-text-soft">
                                        <span>{tx.subcategory || tx.category}</span>
                                        <span className="font-mono">{fmt(tx.amount)}</span>
                                    </div>
                                ))}
                                {hoverCount > hoverList.length && <div className="text-text-soft">Entre otros...</div>}
                            </div>
                        ) : (
                            <div className="text-text-soft">Sin movimientos</div>
                        )}
                    </div>
                )}
            </div>

            <div className="mb-5 flex gap-4 text-xs text-text-soft">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-positive" />Ingresos</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-negative" />Gastos</span>
            </div>

            <div className="overflow-hidden rounded border border-border bg-surface shadow">
                <div className="border-b border-border px-5 py-4">
                    <h3 className="text-[13px] font-semibold uppercase tracking-wide text-text-soft">Categoría principal por mes</h3>
                </div>
                {trends.slice().reverse().map((t) => (
                    <div key={t.month} className="flex items-center justify-between border-b border-border px-5 py-3 last:border-b-0">
                        <span className="text-sm capitalize">{monthFullLabel(t.month)}</span>
                        <span className="flex items-center gap-1.5 text-sm">
                            {t.topCategory ? (
                                <><EmojiOrIcon value={t.topCategory.category} map={CATEGORY_ICON_MAP} className="h-3.5 w-3.5 shrink-0" /> {t.topCategory.category}</>
                            ) : '—'}
                        </span>
                        <span className="font-mono text-sm text-text-soft">
                            {t.topCategory ? fmt(-t.topCategory.amount) : '—'}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}