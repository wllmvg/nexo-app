'use client';

import { useState } from 'react';
import { BudgetModal } from './BudgetModal';
import { FundBudgetModal } from './FundBudgetModal';
import { EnvelopeMovementModal } from '@/components/savings/EnvelopeMovementModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { Undo2Icon, PencilIcon, XIcon, EmojiOrIcon, CATEGORY_ICON_MAP, PlusIcon } from '@/components/icons';
import { deleteBudget } from '@/lib/actions/budgets';
import { formatCurrency } from '@/lib/format';
import type { Account, Budget, Envelope, Profile } from '@/lib/database.types';
import type { BudgetWithSpent } from '@/lib/data/budgets';

export function BudgetsClient({
    budgets,
    envelopes,
    accounts,
    profile,
}: {
    budgets: BudgetWithSpent[];
    envelopes: Envelope[];
    accounts: Account[];
    profile: Profile;
}) {
    const [modalBudget, setModalBudget] = useState<Budget | null | 'new'>(null);
    const [fundingBudget, setFundingBudget] = useState<BudgetWithSpent | null>(null);
    const [movementEnvelope, setMovementEnvelope] = useState<Envelope | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const fmt = (n: number) => formatCurrency(n, profile);
    const envelopeByBudgetId = new Map(envelopes.filter((e) => e.budget_id).map((e) => [e.budget_id as string, e]));

    async function handleDelete(id: string) {
        await deleteBudget(id);
        setConfirmDeleteId(null);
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
                    className="btn-primary px-4 py-2.5 text-sm"
                >
                    <PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Nuevo presupuesto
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
                    const barColor = pct >= 100 ? 'bg-negative' : pct >= 80 ? 'bg-warning' : 'bg-positive';
                    const isWeekly = b.period === 'semanal';
                    const envelope = envelopeByBudgetId.get(b.id) ?? null;
                    return (
                        <div key={b.id} className="rounded bg-surface border border-border p-4 shadow">
                            <div className="mb-2 flex items-start justify-between gap-2">
                                <span className="flex items-center gap-1.5 text-[15px] font-semibold">
                                    <EmojiOrIcon value={b.category} map={CATEGORY_ICON_MAP} className="h-4 w-4 shrink-0" /> {b.name}
                                </span>
                                <span className="shrink-0 rounded-full border border-border bg-surface-alt px-2 py-0.5 text-[11px] font-bold text-text-soft">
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
                            <div className="mb-3 text-xs text-text-soft">
                                {pct}% utilizado {pct >= 100 ? '· límite superado' : ''}
                            </div>

                            {envelope && (
                                <div className="mb-3 rounded-sm bg-surface-alt px-2.5 py-2 text-xs">
                                    <span className="text-text-soft">Apartado disponible</span>{' '}
                                    <b className="font-mono">{fmt(Number(envelope.balance))}</b>
                                </div>
                            )}

                            <div className="flex items-center justify-between gap-1 border-t border-border pt-2.5">
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => setFundingBudget(b)}
                                        className="rounded-sm bg-surface-alt px-2.5 py-1.5 text-xs font-semibold text-primary-dark"
                                    >
                                        {envelope ? <><PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Apartar más</> : 'Apartar dinero'}
                                    </button>
                                    {envelope && (
                                        <button
                                            onClick={() => setMovementEnvelope(envelope)}
                                            className="flex items-center gap-1 rounded-sm bg-surface-alt px-2.5 py-1.5 text-xs font-semibold text-text-soft"
                                            title="Devolver a Tienes"
                                        >
                                            <Undo2Icon className="h-3.5 w-3.5" /> Devolver
                                        </button>
                                    )}
                                </div>
                                <div className="flex gap-1">
                                    <button onClick={() => setModalBudget(b)} className="p-1.5 text-text-soft hover:text-text" title="Editar">
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => setConfirmDeleteId(b.id)} className="p-1.5 text-text-soft hover:text-negative" title="Eliminar">
                                        <XIcon />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {modalBudget !== null && (
                <BudgetModal budget={modalBudget === 'new' ? null : modalBudget} onClose={() => setModalBudget(null)} />
            )}
            {fundingBudget && (
                <FundBudgetModal
                    budgetId={fundingBudget.id}
                    budgetName={fundingBudget.name}
                    existingEnvelope={envelopeByBudgetId.get(fundingBudget.id) ?? null}
                    accounts={accounts}
                    onClose={() => setFundingBudget(null)}
                />
            )}
            {movementEnvelope && (
                <EnvelopeMovementModal envelope={movementEnvelope} initialMode="withdraw" onClose={() => setMovementEnvelope(null)} />
            )}
            {confirmDeleteId && (
                <ConfirmModal
                    message="¿Eliminar este presupuesto?"
                    onConfirm={() => handleDelete(confirmDeleteId)}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
        </div>
    );
}