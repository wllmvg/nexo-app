'use client';

import { useState } from 'react';
import { BudgetModal } from './BudgetModal';
import { deleteBudget } from '@/lib/actions/budgets';
import { CATEGORY_ICONS } from '@/lib/categories';
import { formatCurrency } from '@/lib/format';
import type { Budget, Profile } from '@/lib/database.types';
import type { BudgetWithSpent } from '@/lib/data/budgets';

export function BudgetsClient({ budgets, profile }: { budgets: BudgetWithSpent[]; profile: Profile }) {
    const [modalBudget, setModalBudget] = useState<Budget | null | 'new'>(null);
    const fmt = (n: number) => formatCurrency(n, profile);

    async function handleDelete(id: string) {
        if (!confirm('¿Eliminar este presupuesto?')) return;
        await deleteBudget(id);
    }

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Presupuestos</h1>
                    <p className="text-sm text-text-soft">Cuánto planeas gastar por categoría</p>
                </div>
                <button
                    onClick={() => setModalBudget('new')}
                    className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface"
                >
                    + Nuevo presupuesto
                </button>
            </div>

            {budgets.length === 0 && (
                <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                    Aún no has creado presupuestos.
                </p>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {budgets.map((b) => {
                    const pct = Math.min(100, Math.round((b.spent / b.limit) * 100));
                    const barColor = pct >= 100 ? 'bg-negative' : pct >= 80 ? 'bg-[#e0b04b]' : 'bg-positive';
                    const isWeekly = b.period === 'semanal';
                    return (
                        <div key={b.id} className="rounded bg-surface border border-border p-4 shadow">
                            <div className="mb-2 flex items-start justify-between gap-2">
                                <span className="text-[14.5px] font-semibold">
                                    {CATEGORY_ICONS[b.category] ?? ''} {b.name}
                                </span>
                                <span className="shrink-0 rounded-full border border-border bg-surface-alt px-2 py-0.5 text-[10.5px] font-bold text-text-soft">
                                    {isWeekly ? 'Semanal' : 'Mensual'}
                                </span>
                            </div>
                            <div className="mb-1 text-[11px] text-text-soft">
                                {b.category}{b.subcategory ? ` · ${b.subcategory}` : ''}
                            </div>
                            <div className="mb-2 text-xs text-text-soft">
                                {fmt(b.spent)} de {fmt(b.limit)} · {isWeekly ? 'esta semana' : 'este mes'}
                            </div>
                            <div className="mb-2 h-2 overflow-hidden rounded-full bg-surface-alt">
                                <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                            </div>
                            <div className="mb-3 text-[11.5px] text-text-soft">
                                {pct}% utilizado {pct >= 100 ? '· límite superado' : ''}
                            </div>
                            <div className="flex justify-end gap-1 border-t border-border pt-2.5">
                                <button onClick={() => setModalBudget(b)} className="p-1.5 text-text-soft hover:text-text" title="Editar">
                                    ✎
                                </button>
                                <button onClick={() => handleDelete(b.id)} className="p-1.5 text-text-soft hover:text-negative" title="Eliminar">
                                    ✕
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {modalBudget !== null && (
                <BudgetModal budget={modalBudget === 'new' ? null : modalBudget} onClose={() => setModalBudget(null)} />
            )}
        </div>
    );
}