'use client';

import { useState } from 'react';
import { GoalModal } from './GoalModal';
import { GoalMovementModal } from './GoalMovementModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteGoal } from '@/lib/actions/goals';
import { formatCurrency } from '@/lib/format';
import { goalBalance } from '@/lib/goals-utils';
import { PencilIcon, XIcon, PlusIcon } from '@/components/icons';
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

    const totalAll = goals.reduce((s, g) => s + goalBalance(g.contributions), 0);

    return (
        <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Metas</h1>
                    <p className="text-sm text-text-soft">
                        {goals.length > 0 ? `Llevan ${fmt(totalAll)} ahorrados juntos` : 'Lo que están ahorrando juntos'}
                    </p>
                </div>
                <button onClick={() => setModalGoal('new')} className="btn-primary px-4 py-2.5 text-sm">
                    <PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Nueva meta
                </button>
            </div>

            {goals.length === 0 && (
                <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                    Aún no tienen metas de ahorro en pareja.
                </p>
            )}

            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
                {goals.map((g) => {
                    const mine = goalBalance(g.contributions.filter((c) => c.profile_id === profile.id));
                    const theirs = goalBalance(g.contributions.filter((c) => c.profile_id !== profile.id));
                    const total = mine + theirs;
                    const pct = Math.min(100, Math.round((total / g.target) * 100));
                    const share = (v: number) => (total > 0 ? Math.max(0, Math.min(100, Math.round((v / total) * 100))) : 0);
                    const people = [{ name: profile.name, value: mine, color: 'border-person-a' }];
                    if (partnerName || theirs !== 0) people.push({ name: partnerName ?? 'Pareja', value: theirs, color: 'border-person-b' });

                    return (
                        <article key={g.id} className="rounded bg-surface border border-border p-5 shadow">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <h2 className="break-words font-display text-lg font-semibold">{g.name}</h2>
                                    <div className="text-xs text-text-soft">{g.target_date ?? 'Sin fecha límite'}</div>
                                </div>
                                <div className="flex shrink-0">
                                    <button onClick={() => setModalGoal(g)} className="grid h-10 w-10 place-items-center rounded-sm text-text-soft hover:bg-surface-alt hover:text-text" title="Editar" aria-label={`Editar ${g.name}`}>
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => setConfirmDeleteId(g.id)} className="grid h-10 w-10 place-items-center rounded-sm text-text-soft hover:bg-surface-alt hover:text-negative" title="Eliminar" aria-label={`Eliminar ${g.name}`}>
                                        <XIcon />
                                    </button>
                                </div>
                            </div>

                            <div className="my-2 text-center">
                                <div className="font-display text-3xl font-extrabold">{pct}%</div>
                                <div className="text-xs text-text-soft">{fmt(total)} de {fmt(g.target)}</div>
                            </div>

                            <div className="mb-3 flex h-2.5 overflow-hidden rounded-full bg-surface-alt">
                                <div className="h-full bg-person-a" style={{ width: `${Math.max(0, (mine / g.target) * 100)}%` }} />
                                <div className="h-full bg-person-b" style={{ width: `${Math.max(0, (theirs / g.target) * 100)}%` }} />
                            </div>

                            <div className="mb-3 flex gap-2.5">
                                {people.map((p) => (
                                    <div key={p.color} className={`min-w-0 flex-1 rounded-sm border-b-[6px] bg-surface-alt p-3 text-center ${p.color}`}>
                                        <div className="truncate text-xs text-text-soft">{p.name}</div>
                                        <div className="font-mono text-lg font-extrabold">{fmt(p.value)}</div>
                                        <div className="text-xs">{share(p.value)}% del total</div>
                                    </div>
                                ))}
                            </div>

                            <button onClick={() => setMovementGoal(g)} className="w-full btn-primary py-2.5 text-sm">
                                Aportar o retirar
                            </button>

                            {g.contributions.length > 0 && (
                                <div className="mt-3 border-t border-border pt-2.5">
                                    {g.contributions.slice(0, 4).map((c) => (
                                        <div key={c.id} className="flex justify-between gap-2 py-1 text-xs text-text-soft">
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
                        </article>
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