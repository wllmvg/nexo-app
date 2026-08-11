'use client';

import { useState } from 'react';
import { GoalModal } from './GoalModal';
import { GoalMovementModal } from './GoalMovementModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteGoal } from '@/lib/actions/goals';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon } from '@/components/icons';
import type { Goal, Profile } from '@/lib/database.types';
import type { GoalWithContributions } from '@/lib/data/goals';

export function GoalsClient({
    goals,
    profile,
    partnerName,
}: {
    goals: GoalWithContributions[];
    profile: Profile;
    partnerName: string | null;
}) {
    const [modalGoal, setModalGoal] = useState<Goal | null | 'new'>(null);
    const [movementGoal, setMovementGoal] = useState<GoalWithContributions | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const fmt = (n: number) => formatCurrency(n, profile);

    async function handleDelete(id: string) {
        await deleteGoal(id);
        setConfirmDeleteId(null);
    }

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Metas</h1>
                    <p className="text-sm text-text-soft">Lo que están ahorrando juntos</p>
                </div>
                <button
                    onClick={() => setModalGoal('new')}
                    className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface"
                >
                    + Nueva meta
                </button>
            </div>

            {goals.length === 0 && (
                <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                    Aún no tienen metas de ahorro en pareja.
                </p>
            )}

            <div className="flex flex-col gap-3.5">
                {goals.map((g) => {
                    const myBalance = g.contributions
                        .filter((c) => c.profile_id === profile.id)
                        .reduce((s, c) => s + (c.type === 'aporte' ? c.amount : -c.amount), 0);
                    const partnerBalance = g.contributions
                        .filter((c) => c.profile_id !== profile.id)
                        .reduce((s, c) => s + (c.type === 'aporte' ? c.amount : -c.amount), 0);
                    const total = myBalance + partnerBalance;
                    const pct = Math.min(100, Math.round((total / g.target) * 100));
                    const pctMine = Math.max(0, (myBalance / g.target) * 100);
                    const pctPartner = Math.max(0, (partnerBalance / g.target) * 100);
                    const recent = g.contributions.slice(0, 4);

                    return (
                        <div key={g.id} className="rounded bg-surface border border-border p-5 shadow">
                            <div className="mb-2.5 flex items-start justify-between gap-2">
                                <div>
                                    <div className="font-display text-[16.5px] font-semibold">{g.name}</div>
                                    <div className="text-xs text-text-soft">{g.target_date ?? 'Sin fecha límite'}</div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="font-mono text-[15px] font-bold">{pct}%</span>
                                    <button onClick={() => setModalGoal(g)} className="p-1 text-text-soft hover:text-text" title="Editar">
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => setConfirmDeleteId(g.id)} className="p-1 text-text-soft hover:text-negative" title="Eliminar">
                                        <XIcon />
                                    </button>
                                </div>
                            </div>

                            <div className="mb-2 h-2.5 overflow-hidden rounded-full bg-surface-alt">
                                <div className="flex h-full">
                                    <div className="h-full bg-person-a" style={{ width: `${pctMine}%` }} />
                                    <div className="h-full bg-person-b" style={{ width: `${pctPartner}%` }} />
                                </div>
                            </div>

                            <div className="mb-3 flex justify-between text-xs">
                                <span>Ahorrado <b>{fmt(total)}</b></span>
                                <span>Meta <b>{fmt(g.target)}</b></span>
                            </div>

                            <div className="mb-3 flex flex-wrap gap-3 text-xs text-text-soft">
                                <span className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full bg-person-a" />
                                    {profile.name}: {fmt(myBalance)}
                                </span>
                                {partnerName && (
                                    <span className="flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-full bg-person-b" />
                                        {partnerName}: {fmt(partnerBalance)}
                                    </span>
                                )}
                            </div>

                            <button
                                onClick={() => setMovementGoal(g)}
                                className="w-full rounded-sm bg-primary py-2 text-xs font-semibold text-surface"
                            >
                                Aportar / Retirar
                            </button>

                            {recent.length > 0 && (
                                <div className="mt-3 border-t border-border pt-2.5">
                                    {recent.map((c) => (
                                        <div key={c.id} className="flex justify-between py-1 text-[11.5px] text-text-soft">
                                            <span>
                                                {c.type === 'retiro' ? 'Retiro' : 'Aporte'} ·{' '}
                                                {c.profile_id === profile.id ? profile.name : partnerName ?? 'Pareja'}
                                            </span>
                                            <span className="font-mono">
                                                {c.type === 'retiro' ? '-' : ''}
                                                {fmt(c.amount)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {modalGoal !== null && (
                <GoalModal goal={modalGoal === 'new' ? null : modalGoal} onClose={() => setModalGoal(null)} />
            )}
            {movementGoal && <GoalMovementModal goal={movementGoal} onClose={() => setMovementGoal(null)} />}
            {confirmDeleteId && (
                <ConfirmModal
                    message="¿Eliminar esta meta? Se perderá el historial de aportes."
                    onConfirm={() => handleDelete(confirmDeleteId)}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
        </div>
    );
}