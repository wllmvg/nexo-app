'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CardModal } from './CardModal';
import { AccountModal } from '@/components/accounts/AccountModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteAccount } from '@/lib/actions/accounts';
import { cardGradient } from '@/lib/card-style';
import { formatCurrency } from '@/lib/format';
import { EmojiOrIcon, ACCOUNT_ICON_MAP, PlusIcon, PencilIcon, XIcon } from '@/components/icons';
import type { Profile } from '@/lib/database.types';
import type { CardWithRecent } from '@/lib/data/cards';

export function CardsClient({ cards, profile }: { cards: CardWithRecent[]; profile: Profile }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<CardWithRecent | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const fmt = (n: number) => formatCurrency(n, profile);

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Tarjetas</h1>
                    <p className="text-sm text-text-soft">Tus tarjetas de crédito, de un vistazo</p>
                </div>
                <button
                    onClick={() => setModalOpen(true)}
                    className="btn-primary flex items-center gap-1.5 px-4 py-2.5 text-sm"
                >
                    <PlusIcon /> Agregar tarjeta
                </button>
            </div>

            {cards.length === 0 && (
                <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                    Aún no tienes tarjetas registradas. Agrega la primera con el botón de arriba.
                </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cards.map((c) => {
                    const used = Math.abs(c.balance);
                    const pct = c.credit_limit ? Math.min(100, Math.round((used / c.credit_limit) * 100)) : null;
                    return (
                        <div
                            key={c.id}
                            className="relative flex min-h-[170px] flex-col justify-between overflow-hidden rounded-[20px] p-5 text-white shadow"
                            style={{ background: cardGradient(c.color) }}
                        >
                            <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/10" />
                            {/* toda la tarjeta abre el detalle; los botones quedan por encima */}
                            <Link href={`/tarjetas/${c.id}`} className="absolute inset-0 z-10" aria-label={`Ver ${c.name}`} />
                            <div className="flex items-start justify-between">
                                <EmojiOrIcon value={c.icon} map={ACCOUNT_ICON_MAP} className="h-6 w-6" />
                                <div className="relative z-20 flex items-center gap-1">
                                    <span className="mr-1 text-[11px] opacity-75">Crédito</span>
                                    <button onClick={() => setEditing(c)} className="grid h-9 w-9 place-items-center rounded-sm hover:bg-white/20" title="Editar" aria-label={`Editar ${c.name}`}>
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => setConfirmDeleteId(c.id)} className="grid h-9 w-9 place-items-center rounded-sm hover:bg-white/20" title="Eliminar" aria-label={`Eliminar ${c.name}`}>
                                        <XIcon />
                                    </button>
                                </div>
                            </div>
                            <div>
                                <div className="font-display text-[15px] font-semibold">{c.name}</div>
                                <div className="mt-3.5 font-mono text-2xl font-bold">{fmt(c.balance)}</div>
                                {c.credit_limit ? (
                                    <>
                                        <div className="mt-0.5 text-xs opacity-80">
                                            Cupo disponible: {fmt(c.credit_limit - used)} de {fmt(c.credit_limit)}
                                        </div>
                                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/25">
                                            <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
                                        </div>
                                    </>
                                ) : (
                                    <div className="mt-0.5 text-xs opacity-80">Sin cupo definido</div>
                                )}
                                {c.recentTransactions.length > 0 && (
                                    <div className="mt-3.5 flex flex-col gap-0.5 text-xs opacity-85">
                                        {c.recentTransactions.map((t) => (
                                            <span key={t.id}>
                                                {t.subcategory || t.category} · {fmt(t.amount)}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {modalOpen && <CardModal profile={profile} onClose={() => setModalOpen(false)} />}
            {editing && <AccountModal account={editing} onClose={() => setEditing(null)} />}
            {confirmDeleteId && (
                <ConfirmModal
                    message="¿Eliminar esta tarjeta? También se borran sus movimientos."
                    onConfirm={async () => {
                        await deleteAccount(confirmDeleteId);
                        setConfirmDeleteId(null);
                    }}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
        </div>
    );
}