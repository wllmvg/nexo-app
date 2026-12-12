'use client';

import { useState } from 'react';
import { formatCurrency } from '@/lib/format';
import { EmojiOrIcon, CATEGORY_ICON_MAP } from '@/components/icons';
import type { Profile } from '@/lib/database.types';
import type { TrendsResult } from '@/lib/data/trends';

const MONTH_NAMES = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const monthName = (month: string) => MONTH_NAMES[Number(month.slice(5)) - 1] ?? '';
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function TrendsClient({ months, transactions, profile }: TrendsResult & { profile: Profile }) {
    const [sel, setSel] = useState(months.length - 1);
    const fmt = (n: number) => formatCurrency(n, profile);
    const difference = (d: number) => (d < 0 ? `${fmt(-d)} menos` : d > 0 ? `${fmt(d)} más` : 'Igual');
    const tone = (d: number) => (d < 0 ? 'text-positive' : d > 0 ? 'text-negative' : 'text-text-soft');

    const byMonth = months.map((month) => {
        const totals = new Map<string, number>();
        for (const t of transactions) {
            if (t.date.slice(0, 7) !== month) continue;
            totals.set(t.category, (totals.get(t.category) ?? 0) + Math.abs(Number(t.amount)));
        }
        return { month, totals, total: Array.from(totals.values()).reduce((s, v) => s + v, 0) };
    });
    const maxTotal = Math.max(1, ...byMonth.map((m) => m.total));

    const now = byMonth[sel]!;
    const prev = byMonth[sel - 1];
    const delta = now.total - (prev?.total ?? 0);

    // Primero lo que más subió; sin mes anterior, lo que más pesa.
    const rows = Array.from(new Set([...Array.from(now.totals.keys()), ...Array.from(prev?.totals.keys() ?? [])]))
        .map((category) => {
            const value = now.totals.get(category) ?? 0;
            const before = prev?.totals.get(category) ?? 0;
            return { category, value, before, diff: value - before };
        })
        .sort((a, b) => (prev ? b.diff - a.diff : b.value - a.value));
    const maxRow = Math.max(1, ...rows.flatMap((r) => [r.value, r.before]));

    const bar = (month: string, value: number, selected: boolean) => (
        <div className="flex items-center gap-2.5 text-xs">
            <span className="w-20 shrink-0 capitalize text-text-soft">{monthName(month)}</span>
            <span className="flex min-w-0 flex-1 items-center gap-2">
                <span className={`h-3.5 shrink-0 rounded-full ${selected ? 'bg-primary' : 'bg-border'}`} style={{ width: `${Math.max(2, (value / maxRow) * 55)}%` }} />
                <span className={`font-mono ${selected ? 'font-bold' : 'text-text-soft'}`}>{fmt(value)}</span>
            </span>
        </div>
    );

    return (
        <div className="mx-auto max-w-2xl space-y-4">
            <div>
                <h1 className="font-display text-2xl font-semibold">Tendencias</h1>
                <p className="text-sm text-text-soft">Compara lo que gastaste cada mes con el anterior</p>
            </div>

            <div className="rounded bg-surface border border-border p-4 shadow">
                <h2 className="mb-2 font-semibold">Toca un mes</h2>
                <div className="grid grid-cols-6 items-end gap-1.5">
                    {byMonth.map((m, i) => (
                        <button
                            key={m.month}
                            type="button"
                            onClick={() => setSel(i)}
                            aria-pressed={i === sel}
                            aria-label={`${capitalize(monthName(m.month))}: gastaste ${fmt(m.total)}`}
                            className={`flex flex-col items-center justify-end gap-1.5 rounded-sm border-2 py-1.5 text-xs font-bold ${i === sel ? 'border-primary bg-surface-alt' : 'border-transparent'}`}
                        >
                            <span className={`block w-6 rounded-t-md ${i === sel ? 'bg-primary' : 'bg-border'}`} style={{ height: Math.max(3, Math.round((m.total / maxTotal) * 90)) }} />
                            {capitalize(monthName(m.month).slice(0, 3))}
                        </button>
                    ))}
                </div>
            </div>

            <div className="rounded bg-surface border border-border p-5 shadow" aria-live="polite">
                <div className="text-lg">En {monthName(now.month)} gastaste</div>
                <div className="font-display text-4xl font-extrabold tracking-tight">{fmt(now.total)}</div>
                {prev ? (
                    <div className={`mt-2 inline-block rounded-full bg-surface-alt px-3.5 py-1.5 text-sm font-bold ${tone(delta)}`}>
                        {difference(delta)} que en {monthName(prev.month)}
                    </div>
                ) : (
                    <p className="mt-2 text-sm text-text-soft">Es el primer mes de la lista, no hay con qué comparar.</p>
                )}
                {sel === months.length - 1 && (
                    <p className="mt-2 text-xs text-text-soft">{capitalize(monthName(now.month))} va hasta hoy, todavía puede subir.</p>
                )}
            </div>

            <div className="rounded bg-surface border border-border p-5 shadow">
                <h2 className="font-semibold">En qué se fue</h2>
                {rows.length === 0 && <p className="mt-2 text-sm text-text-soft">Sin gastos en {monthName(now.month)}.</p>}
                <ul className="divide-y divide-border">
                    {rows.map((r) => (
                        <li key={r.category} className="space-y-1.5 py-3 last:pb-0">
                            <div className="flex items-center justify-between gap-3">
                                <span className="flex min-w-0 items-center gap-1.5 font-semibold">
                                    <EmojiOrIcon value={r.category} map={CATEGORY_ICON_MAP} className="h-4 w-4 shrink-0" />
                                    <span className="truncate">{r.category}</span>
                                </span>
                                {prev && <span className={`shrink-0 text-xs font-bold ${tone(r.diff)}`}>{difference(r.diff)}</span>}
                            </div>
                            {bar(now.month, r.value, true)}
                            {prev && bar(prev.month, r.before, false)}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
