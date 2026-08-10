'use client';

import { useState } from 'react';
import { AccountModal } from '@/components/accounts/AccountModal';
import { formatCurrency } from '@/lib/format';
import { EmojiOrIcon, ACCOUNT_ICON_MAP } from '@/components/icons';
import type { Profile } from '@/lib/database.types';
import type { CardWithRecent } from '@/lib/data/cards';

const GRADIENTS = [
    'linear-gradient(135deg,#3d3d3d,#151515)',
    'linear-gradient(135deg,#8b5cf6,#3730a3)',
    'linear-gradient(135deg,#0ea5a5,#0b4a4a)',
    'linear-gradient(135deg,#e8434b,#7a1620)',
];

export function CardsClient({ cards, profile }: { cards: CardWithRecent[]; profile: Profile }) {
    const [modalOpen, setModalOpen] = useState(false);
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
                    className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface"
                >
                    + Agregar tarjeta
                </button>
            </div>

            {cards.length === 0 && (
                <p className="rounded bg-surface border border-border p-8 text-center text-sm text-text-soft">
                    Aún no tienes tarjetas registradas. Agrégalas desde aquí o desde Cuentas.
                </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cards.map((c, i) => {
                    const used = Math.abs(c.balance);
                    const pct = c.credit_limit ? Math.min(100, Math.round((used / c.credit_limit) * 100)) : null;
                    return (
                        <div
                            key={c.id}
                            className="relative flex min-h-[170px] flex-col justify-between overflow-hidden rounded-[20px] p-5 text-white shadow"
                            style={{ background: GRADIENTS[i % GRADIENTS.length] }}
                        >
                            <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/10" />
                            <div className="flex items-start justify-between">
                                <EmojiOrIcon value={c.icon} map={ACCOUNT_ICON_MAP} className="h-6 w-6" />
                                <span className="text-[11px] opacity-75">Crédito</span>
                            </div>
                            <div>
                                <div className="font-display text-[15px] font-semibold">{c.name}</div>
                                <div className="mt-3.5 font-mono text-2xl font-bold">{fmt(c.balance)}</div>
                                {c.credit_limit ? (
                                    <>
                                        <div className="mt-0.5 text-[11.5px] opacity-80">
                                            Cupo disponible: {fmt(c.credit_limit - used)} de {fmt(c.credit_limit)}
                                        </div>
                                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/25">
                                            <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
                                        </div>
                                    </>
                                ) : (
                                    <div className="mt-0.5 text-[11.5px] opacity-80">Sin cupo definido</div>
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

            {modalOpen && <AccountModal account={null} defaultType="credito" onClose={() => setModalOpen(false)} />}
        </div>
    );
}