'use client';

import { useEffect, useState } from 'react';
import { NewSavingsEnvelopeModal } from './NewSavingsEnvelopeModal';
import { EnvelopeMovementModal } from './EnvelopeMovementModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteEnvelope } from '@/lib/actions/envelopes';
import { formatCurrency } from '@/lib/format';
import { ArrowLeftRightIcon, XIcon, EyeIcon, EyeOffIcon, PlusIcon } from '@/components/icons';
import type { Account, Envelope, Profile } from '@/lib/database.types';
import type { MonthSavings } from '@/lib/data/savings';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function EnvelopesSection({
    envelopes,
    accounts,
    profile,
    data,
}: {
    envelopes: Envelope[];
    accounts: Account[];
    profile: Profile;
    data: MonthSavings[];
}) {
    const [newOpen, setNewOpen] = useState(false);
    const [movementEnvelope, setMovementEnvelope] = useState<Envelope | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    // El total arranca oculto, como antes.
    const [showTotal, setShowTotal] = useState(false);
    useEffect(() => { if (localStorage.getItem('showAmounts') === '1') setShowTotal(true); }, []);
    const fmt = (n: number) => formatCurrency(n, profile);
    const accountsById = new Map(accounts.map((a) => [a.id, a]));
    const total = envelopes.reduce((s, e) => s + Number(e.balance), 0);
    const current = data[data.length - 1];
    const avgRate = data.length > 0 ? Math.round(data.reduce((s, m) => s + m.savingsRate, 0) / data.length) : 0;

    async function handleDelete(id: string) {
        await deleteEnvelope(id);
        setConfirmDeleteId(null);
    }

    return (
        <div>
            <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Ahorro</h1>
                    <p className="text-sm text-text-soft">Lo que guardas y lo que te queda cada mes</p>
                </div>
                <button onClick={() => setNewOpen(true)} className="btn-primary shrink-0 px-4 py-2.5 text-sm">
                    <PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Nuevo ahorro
                </button>
            </div>

            <div className="mb-5 rounded-[20px] bg-primary p-5 text-surface shadow">
                <div className="flex items-center gap-2 font-bold">
                    Tienes ahorrado
                    <button
                        type="button"
                        onClick={() => setShowTotal((v) => !v)}
                        className="grid h-9 w-9 place-items-center rounded-sm"
                        aria-label={showTotal ? 'Ocultar total' : 'Mostrar total'}
                    >
                        {showTotal ? <EyeIcon /> : <EyeOffIcon />}
                    </button>
                </div>
                <div className="font-display text-4xl font-extrabold tracking-tight">{showTotal ? fmt(total) : '******'}</div>
                {current && (
                    <div className="mt-1 text-[13px]">
                        Este mes: {current.savingsRate}% (te quedaron {fmt(current.net)} de {fmt(current.income)}) · promedio de 6 meses: {avgRate}%
                    </div>
                )}
            </div>

            <h2 className="mb-3 font-bold">Tus frascos</h2>
            {envelopes.length === 0 ? (
                <p className="mb-5 rounded border border-border bg-surface p-8 text-center text-sm text-text-soft">
                    Aún no tienes ahorros - crea uno para guardar plata que te sobre, sin que desaparezca de tus cuentas.
                </p>
            ) : (
                <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {envelopes.map((e) => {
                        const acc = accountsById.get(e.account_id);
                        const pct = total > 0 ? Math.round((Number(e.balance) / total) * 100) : 0;
                        return (
                            <article key={e.id} className="flex flex-col items-center gap-1.5 rounded border border-border bg-surface p-4 text-center shadow">
                                <div className="relative z-10 -mb-3 h-2.5 w-[66px] rounded-full bg-text-soft" />
                                <div
                                    className="relative mt-2 h-28 w-24 overflow-hidden rounded-b-[28px] rounded-t-[14px] border-[3px] border-border"
                                    role="img"
                                    aria-label={`${pct}% de tu ahorro`}
                                >
                                    <div className="absolute inset-x-0 bottom-0 bg-primary transition-[height] motion-reduce:transition-none" style={{ height: `${pct}%` }} />
                                </div>
                                <h3 className="font-bold">{e.name}</h3>
                                <div className="font-mono text-[28px] font-extrabold leading-tight tracking-tight">{fmt(Number(e.balance))}</div>
                                <div className="text-[13px] text-text-soft">
                                    {pct}% de tu ahorro · {acc ? acc.name : 'Cuenta eliminada'}
                                </div>
                                <div className="mt-auto flex items-center gap-1.5 pt-1">
                                    <button onClick={() => setMovementEnvelope(e)} className="flex min-h-10 items-center gap-1.5 rounded-sm bg-surface-alt px-3 text-sm font-bold text-primary">
                                        <ArrowLeftRightIcon className="h-4 w-4" /> Ahorrar o retirar
                                    </button>
                                    <button onClick={() => setConfirmDeleteId(e.id)} className="grid h-10 w-10 place-items-center rounded-sm text-text-soft hover:bg-surface-alt hover:text-negative" title="Eliminar" aria-label={`Eliminar ${e.name}`}>
                                        <XIcon />
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <div className="rounded border border-border bg-surface p-4 shadow">
                <h2 className="mb-3 font-bold">Cuánto guardaste cada mes</h2>
                <div className="grid grid-cols-6 items-end gap-2 text-center text-xs">
                    {data.map((m, i) => (
                        <div key={m.month} title={`Te quedaron ${fmt(m.net)}`}>
                            <div className="flex h-[130px] flex-col justify-end gap-1">
                                <span className="font-bold">{m.savingsRate}%</span>
                                <div
                                    className={`rounded-t-lg ${m.net < 0 ? 'bg-negative' : i === data.length - 1 ? 'bg-primary' : 'bg-surface-alt'}`}
                                    style={{ height: Math.max(4, Math.min(100, Math.abs(m.savingsRate))) }}
                                />
                            </div>
                            <div>{MONTHS[Number(m.month.slice(5)) - 1]}</div>
                        </div>
                    ))}
                </div>
            </div>

            {newOpen && <NewSavingsEnvelopeModal accounts={accounts} onClose={() => setNewOpen(false)} />}
            {movementEnvelope && (
                <EnvelopeMovementModal envelope={movementEnvelope} onClose={() => setMovementEnvelope(null)} />
            )}
            {confirmDeleteId && (
                <ConfirmModal
                    message='¿Eliminar este ahorro? El dinero que tenga vuelve a "Tienes".'
                    onConfirm={() => handleDelete(confirmDeleteId)}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
        </div>
    );
}
