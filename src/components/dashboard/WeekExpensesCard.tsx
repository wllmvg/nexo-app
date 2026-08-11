'use client';

import { useState } from 'react';
import { formatCurrency } from '@/lib/format';
import type { Profile } from '@/lib/database.types';
import type { DayExpense } from '@/lib/data/dashboard';

// Tooltip que sigue el mouse, igual criterio que el prototipo (un solo nodo
// flotante reutilizado por barra, position:fixed, en vez de un tooltip por
// barra) — evita re-crear el popover 7 veces por render.
export function WeekExpensesCard({ data, profile }: { data: DayExpense[]; profile: Pick<Profile, 'currency_symbol' | 'currency_decimals'> }) {
    const fmt = (n: number) => formatCurrency(n, profile);
    const [hover, setHover] = useState<{ x: number; y: number; day: DayExpense } | null>(null);
    const max = Math.max(1, ...data.map((d) => d.amount));

    return (
        <div className="relative rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">Últimos 7 días</h3>
            <div className="mb-1 font-mono text-lg font-bold text-negative">
                {fmt(-data.reduce((s, d) => s + d.amount, 0))}
            </div>
            <div className="flex h-11 items-end gap-1.5">
                {data.map((d) => (
                    <div
                        key={d.date}
                        className="flex-1 rounded-t-sm bg-negative opacity-55 hover:opacity-90"
                        style={{ height: `${Math.max(4, (d.amount / max) * 100)}%` }}
                        onMouseEnter={(e) => setHover({ x: e.clientX, y: e.clientY, day: d })}
                        onMouseMove={(e) => setHover((h) => (h ? { ...h, x: e.clientX, y: e.clientY } : h))}
                        onMouseLeave={() => setHover(null)}
                    />
                ))}
            </div>
            <div className="mt-1 flex gap-1.5">
                {data.map((d) => (
                    <span key={d.date} className="flex-1 text-center text-[10px] text-text-soft">{d.label}</span>
                ))}
            </div>

            {hover && (
                <div
                    className="pointer-events-none fixed z-[200] -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-sm border border-border bg-surface px-3 py-2 shadow"
                    style={{ left: hover.x, top: hover.y - 14 }}
                >
                    <div className="text-[11px] capitalize text-text-soft">{hover.day.fullLabel}</div>
                    <div className="font-mono text-[13px] font-bold">Gastaste {fmt(-hover.day.amount)}</div>
                    {hover.day.top.length > 0 && (
                        <div className="mt-1.5 border-t border-border pt-1.5">
                            {hover.day.top.map((t, i) => (
                                <div key={i} className="text-[11.5px] text-text-soft">{t.label} — {fmt(-t.amount)}</div>
                            ))}
                            {hover.day.moreCount > 0 && (
                                <div className="mt-0.5 text-[10.5px] italic text-text-soft opacity-75">Entre otros…</div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
