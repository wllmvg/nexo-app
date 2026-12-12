'use client';

import { useState } from 'react';
import { NewSavingsEnvelopeModal } from './NewSavingsEnvelopeModal';
import { EnvelopeMovementModal } from './EnvelopeMovementModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteEnvelope } from '@/lib/actions/envelopes';
import { formatCurrency } from '@/lib/format';
import { ArrowLeftRightIcon, XIcon, EmojiOrIcon, ACCOUNT_ICON_MAP, PlusIcon } from '@/components/icons';
import type { Account, Envelope, Profile } from '@/lib/database.types';

export function EnvelopesSection({
    envelopes,
    accounts,
    profile,
}: {
    envelopes: Envelope[];
    accounts: Account[];
    profile: Profile;
}) {
    const [newOpen, setNewOpen] = useState(false);
    const [movementEnvelope, setMovementEnvelope] = useState<Envelope | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const fmt = (n: number) => formatCurrency(n, profile);
    const accountsById = new Map(accounts.map((a) => [a.id, a]));

    async function handleDelete(id: string) {
        await deleteEnvelope(id);
        setConfirmDeleteId(null);
    }

    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[13px] font-semibold uppercase tracking-wide text-text-soft">Apartados de ahorro</h3>
                <button onClick={() => setNewOpen(true)} className="text-xs font-semibold text-primary-dark">
                    <PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Nuevo
                </button>
            </div>

            {envelopes.length === 0 ? (
                <p className="text-sm text-text-soft">
                    Aún no tienes apartados — crea uno para guardar plata que te sobre, sin que desaparezca de tus cuentas.
                </p>
            ) : (
                <div className="flex flex-col gap-2.5">
                    {envelopes.map((e) => {
                        const acc = accountsById.get(e.account_id);
                        return (
                            <div key={e.id} className="flex items-center justify-between rounded-sm border border-border bg-surface-alt p-3">
                                <div>
                                    <div className="text-sm font-semibold">{e.name}</div>
                                    <div className="flex items-center gap-1 text-xs text-text-soft">
                                        {acc ? <><EmojiOrIcon value={acc.icon} map={ACCOUNT_ICON_MAP} className="h-3 w-3 shrink-0" /> {acc.name}</> : 'Cuenta eliminada'}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-sm font-bold">{fmt(Number(e.balance))}</span>
                                    <button onClick={() => setMovementEnvelope(e)} className="p-1 text-text-soft hover:text-text" title="Mover dinero">
                                        <ArrowLeftRightIcon />
                                    </button>
                                    <button onClick={() => setConfirmDeleteId(e.id)} className="p-1 text-text-soft hover:text-negative" title="Eliminar">
                                        <XIcon />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {newOpen && <NewSavingsEnvelopeModal accounts={accounts} onClose={() => setNewOpen(false)} />}
            {movementEnvelope && (
                <EnvelopeMovementModal envelope={movementEnvelope} onClose={() => setMovementEnvelope(null)} />
            )}
            {confirmDeleteId && (
                <ConfirmModal
                    message='¿Eliminar este apartado? El dinero que tenga vuelve a "Tienes".'
                    onConfirm={() => handleDelete(confirmDeleteId)}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
        </div>
    );
}