'use client';

import { useState } from 'react';
import { BudgetModal } from './BudgetModal';
import { FundBudgetModal } from './FundBudgetModal';
import { EnvelopeMovementModal } from '@/components/savings/EnvelopeMovementModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { Undo2Icon, PencilIcon, XIcon, EmojiOrIcon, CATEGORY_ICON_MAP, PlusIcon, CheckIcon, ClockIcon, AlertTriangleIcon } from '@/components/icons';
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

    // Lo que va peor sale primero.
    const sorted = [...budgets].sort((a, b) => b.spent / b.limit - a.spent / a.limit);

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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {sorted.map((b) => {
                    const pct = Math.round((b.spent / b.limit) * 100);
                    const left = b.limit - b.spent;
                    const per = b.period === 'semanal' ? 'esta semana' : 'este mes';
                    const envelope = envelopeByBudgetId.get(b.id) ?? null;
                    // El color solo avisa: ámbar desde 80 %, rojo al pasarse.
                    const st =
                        pct >= 100
                            ? { tone: 'text-negative', fill: 'bg-negative', Icon: AlertTriangleIcon, label: left < 0 ? `Te pasaste ${fmt(-left)}` : 'Sin cupo' }
                            : pct >= 80
                                ? { tone: 'text-warning', fill: 'bg-warning', Icon: ClockIcon, label: 'Casi al límite' }
                                : { tone: 'text-text-soft', fill: 'bg-primary', Icon: CheckIcon, label: 'Vas bien' };
                    return (
                        <article key={b.id} className="relative flex flex-col overflow-hidden rounded border border-border bg-surface shadow">
                            {/* solapa del sobre */}
                            <div className="h-16 bg-surface-alt [clip-path:polygon(0_0,100%_0,50%_100%)]" />
                            <div className="absolute left-1/2 top-3 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-xl border border-border bg-surface text-primary">
                                <EmojiOrIcon value={b.category} map={CATEGORY_ICON_MAP} className="h-[22px] w-[22px]" />
                            </div>
                            <div className="flex flex-1 flex-col gap-2 px-4 pb-4 pt-1 text-center">
                                <div>
                                    <h2 className="font-bold">{b.name}</h2>
                                    <div className="text-xs text-text-soft">
                                        {b.category}{b.subcategory ? ` · ${b.subcategory}` : ''}
                                    </div>
                                </div>
                                <div>
                                    <div className={`font-mono text-[30px] font-extrabold leading-tight tracking-tight ${pct >= 80 ? st.tone : ''}`}>
                                        {fmt(Math.abs(left))}
                                    </div>
                                    <div className="text-[13px] text-text-soft">{left < 0 ? 'de más' : 'te quedan'} {per}</div>
                                </div>
                                <div className="h-2.5 overflow-hidden rounded-full bg-surface-alt" role="img" aria-label={`${pct}% utilizado`}>
                                    <div className={`h-full rounded-full ${st.fill}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                                </div>
                                <div className="text-[13px] text-text-soft">{fmt(b.spent)} de {fmt(b.limit)} · {pct}%</div>
                                <div className={`flex items-center justify-center gap-1.5 text-[13px] font-bold ${st.tone}`}>
                                    <st.Icon className="h-4 w-4" /> {st.label}
                                </div>
                                {envelope && (
                                    <div className="text-[13px] text-text-soft">
                                        Apartado disponible <b className="font-mono">{fmt(Number(envelope.balance))}</b>
                                    </div>
                                )}
                                <div className="mt-auto flex flex-wrap items-center justify-between gap-1 pt-2">
                                    <div className="flex flex-wrap gap-1.5">
                                        <button onClick={() => setFundingBudget(b)} className="flex min-h-10 items-center gap-1.5 rounded-sm bg-surface-alt px-3 text-sm font-bold text-primary">
                                            {envelope ? <><PlusIcon className="h-4 w-4" />Apartar más</> : 'Apartar dinero'}
                                        </button>
                                        {envelope && (
                                            <button onClick={() => setMovementEnvelope(envelope)} className="flex min-h-10 items-center gap-1.5 rounded-sm bg-surface-alt px-3 text-sm font-bold text-text-soft" title="Devolver a Tienes">
                                                <Undo2Icon className="h-4 w-4" /> Devolver
                                            </button>
                                        )}
                                    </div>
                                    <div className="ml-auto flex">
                                        <button onClick={() => setModalBudget(b)} className="grid h-10 w-10 place-items-center rounded-sm text-text-soft hover:bg-surface-alt hover:text-text" title="Editar" aria-label={`Editar ${b.name}`}>
                                            <PencilIcon />
                                        </button>
                                        <button onClick={() => setConfirmDeleteId(b.id)} className="grid h-10 w-10 place-items-center rounded-sm text-text-soft hover:bg-surface-alt hover:text-negative" title="Eliminar" aria-label={`Eliminar ${b.name}`}>
                                            <XIcon />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </article>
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