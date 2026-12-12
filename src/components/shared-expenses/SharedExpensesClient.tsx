'use client';

import { useState } from 'react';
import { IncomeSourceModal } from './IncomeSourceModal';
import { SplitCalculator } from './SplitCalculator';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteIncomeSource } from '@/lib/actions/income';
import { monthlyEquivalent } from '@/lib/income-utils';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon, PlusIcon } from '@/components/icons';
import type { Account, IncomeSource, Profile } from '@/lib/database.types';

function IncomeColumn({
    title,
    sources,
    editable,
    fmt,
    onEdit,
    onDelete,
    onAdd,
}: {
    title: string;
    sources: IncomeSource[];
    editable: boolean;
    fmt: (n: number) => string;
    onEdit?: (s: IncomeSource) => void;
    onDelete?: (id: string) => void;
    onAdd?: () => void;
}) {
    const monthly = monthlyEquivalent(sources);
    return (
        <div className="rounded-sm border border-border p-4">
            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[13px] font-semibold uppercase tracking-wide text-text-soft">{title}</h3>
                {editable && (
                    <button onClick={onAdd} className="text-xs font-semibold text-primary-dark">
                        <PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Agregar
                    </button>
                )}
            </div>
            {sources.length === 0 && <p className="text-sm text-text-soft">Sin fuentes de ingreso registradas.</p>}
            <div className="flex flex-col gap-2">
                {sources.map((s) => (
                    <div key={s.id} className="flex items-center justify-between text-sm">
                        <div>
                            <div className="font-semibold">{s.name}</div>
                            <div className="text-xs capitalize text-text-soft">{s.frequency}</div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="font-mono">{fmt(s.amount)}</span>
                            {editable && (
                                <>
                                    <button onClick={() => onEdit?.(s)} className="p-1 text-text-soft hover:text-text" title="Editar">
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => onDelete?.(s.id)} className="p-1 text-text-soft hover:text-negative" title="Eliminar">
                                        <XIcon />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-border pt-2.5 text-xs">
                <span className="text-text-soft">Equivalente mensual</span>
                <b className="font-mono">{fmt(monthly)}</b>
            </div>
        </div>
    );
}

export function SharedExpensesClient({
    profile,
    partnerName,
    mySources,
    partnerSources,
    accounts,
}: {
    profile: Profile;
    partnerName: string | null;
    mySources: IncomeSource[];
    partnerSources: IncomeSource[];
    accounts: Account[];
}) {
    const [modalSource, setModalSource] = useState<IncomeSource | null | 'new'>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const fmt = (n: number) => formatCurrency(n, profile);

    async function handleDelete(id: string) {
        await deleteIncomeSource(id);
        setConfirmDeleteId(null);
    }

    const myMonthly = monthlyEquivalent(mySources);
    const partnerMonthly = monthlyEquivalent(partnerSources);

    return (
        <div>
            <div className="mb-6">
                <h1 className="font-display text-2xl font-semibold">Gastos compartidos</h1>
                <p className="text-sm text-text-soft">Divide una compra en tres pasos</p>
            </div>

            <div className="mx-auto max-w-xl space-y-4">
                <SplitCalculator
                    profile={profile}
                    partnerName={partnerName}
                    myMonthlyIncome={myMonthly}
                    partnerMonthlyIncome={partnerMonthly}
                    accounts={accounts}
                />

                <details className="rounded bg-surface border border-border p-5 shadow">
                    <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-semibold">
                        Sueldos usados para repartir
                        <span className="text-xs font-normal text-text-soft">Ver o cambiar</span>
                    </summary>
                    <div className="mt-3 space-y-3">
                        <IncomeColumn
                            title={profile.name}
                            sources={mySources}
                            editable
                            fmt={fmt}
                            onEdit={(s) => setModalSource(s)}
                            onDelete={setConfirmDeleteId}
                            onAdd={() => setModalSource('new')}
                        />
                        <IncomeColumn title={partnerName ?? 'Tu pareja'} sources={partnerSources} editable={false} fmt={fmt} />
                    </div>
                </details>
            </div>

            {modalSource !== null && (
                <IncomeSourceModal source={modalSource === 'new' ? null : modalSource} onClose={() => setModalSource(null)} />
            )}
            {confirmDeleteId && (
                <ConfirmModal
                    message="¿Eliminar esta fuente de ingreso?"
                    onConfirm={() => handleDelete(confirmDeleteId)}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
        </div>
    );
}