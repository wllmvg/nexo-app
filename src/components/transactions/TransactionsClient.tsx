'use client';

import { useMemo, useState } from 'react';
import { TransactionModal } from './TransactionModal';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { deleteTransaction } from '@/lib/actions/transactions';
import { matchesSearch, groupByDay, isInternalTag } from '@/lib/transactions-utils';
import { usePrefs } from '@/components/shared/PrefsProvider';
import { ALL_CATEGORIES } from '@/lib/categories';
import { formatCurrency } from '@/lib/format';
import { PencilIcon, XIcon, EmojiOrIcon, CATEGORY_ICON_MAP, PlusIcon } from '@/components/icons';
import type { Account, Envelope, Profile, Transaction, TxType } from '@/lib/database.types';

const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTH_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function parseLocalDate(iso: string) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function TransactionsClient({
    transactions,
    accounts,
    envelopes,
    profile,
}: {
    transactions: Transaction[];
    accounts: Account[];
    envelopes: Envelope[];
    profile: Profile;
}) {
    const [modalTx, setModalTx] = useState<Transaction | null | 'new'>(null);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState<'' | TxType>('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const { customCategories } = usePrefs();
    // Incluye las ocultas: los movimientos viejos siguen ahí.
    const categoryNames = [...Object.keys(ALL_CATEGORIES), ...customCategories.map((c) => c.name)];
    const [accountFilter, setAccountFilter] = useState('');
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

    const fmt = (n: number) => formatCurrency(n, profile);
    const accountName = (id: string) => accounts.find((a) => a.id === id)?.name ?? '-';

    const filtered = useMemo(() => {
        return transactions.filter((t) => {
            if (typeFilter && t.type !== typeFilter) return false;
            if (categoryFilter && t.category !== categoryFilter) return false;
            if (accountFilter && t.account_id !== accountFilter) return false;
            if (search && !matchesSearch(t, search)) return false;
            return true;
        });
    }, [transactions, typeFilter, categoryFilter, accountFilter, search]);

    const groups = useMemo(() => groupByDay(filtered), [filtered]);

    async function handleDelete(id: string) {
        await deleteTransaction(id);
        setConfirmDeleteId(null);
    }

    function jumpToDate(iso: string) {
        if (!iso) return;
        let el = document.getElementById(`tx-day-${iso}`);
        if (!el) {
            // Si ese día exacto no tiene movimientos, salta al grupo visible más
            // cercano hacia atrás - mismo comportamiento que el prototipo.
            const groupEls = Array.from(document.querySelectorAll<HTMLElement>('[data-tx-day]'));
            el = groupEls.find((g) => (g.dataset.txDay as string) <= iso) ?? groupEls[groupEls.length - 1] ?? null;
        }
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            el.classList.add('bg-surface-alt');
            setTimeout(() => el?.classList.remove('bg-surface-alt'), 1200);
        }
    }

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Transacciones</h1>
                    <p className="text-sm text-text-soft">Todo lo que has movido, en un solo lugar</p>
                </div>
                <button
                    onClick={() => setModalTx('new')}
                    className="btn-primary shrink-0 whitespace-nowrap px-4 py-2.5 text-sm"
                >
                    <PlusIcon className="mr-1.5 inline h-4 w-4 align-[-3px]" />Nuevo
                </button>
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar por descripción, categoría o etiqueta..."
                    className="min-w-[220px] flex-[2] rounded-sm border border-border bg-surface-alt px-3 py-2 text-sm"
                />
                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as '' | TxType)}
                    className="rounded-sm border border-border bg-surface-alt px-3 py-2 text-sm"
                >
                    <option value="">Todos los tipos</option>
                    <option value="gasto">Gastos</option>
                    <option value="ingreso">Ingresos</option>
                </select>
                <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded-sm border border-border bg-surface-alt px-3 py-2 text-sm"
                >
                    <option value="">Todas las categorías</option>
                    {categoryNames.map((c) => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>
                <select
                    value={accountFilter}
                    onChange={(e) => setAccountFilter(e.target.value)}
                    className="rounded-sm border border-border bg-surface-alt px-3 py-2 text-sm"
                >
                    <option value="">Todas las cuentas</option>
                    {accounts.map((a) => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                </select>
                <input
                    type="date"
                    onChange={(e) => jumpToDate(e.target.value)}
                    title="Ir a una fecha específica"
                    className="rounded-sm border border-border bg-surface-alt px-3 py-2 text-sm"
                />
            </div>

            <div className="overflow-hidden rounded border border-border bg-surface shadow">
                {groups.length === 0 && (
                    <p className="p-8 text-center text-sm text-text-soft">Sin movimientos para estos filtros.</p>
                )}
                {groups.map((g) => {
                    const d = parseLocalDate(g.date);
                    const label = `${DOW[d.getDay()]} ${d.getDate()} de ${MONTH_SHORT[d.getMonth()]}`;
                    const dayNet = g.items.reduce((s, t) => s + t.amount, 0);
                    return (
                        <div key={g.date} id={`tx-day-${g.date}`} data-tx-day={g.date} className="border-b border-border transition-colors last:border-b-0">
                            <div className="sticky top-0 z-[5] flex justify-between border-b border-border bg-surface px-5 py-2.5 text-xs font-bold text-text-soft">
                                <span className="first-letter:uppercase">{label}</span>
                                <span className={`font-mono ${dayNet < 0 ? 'text-negative' : 'text-positive'}`}>{fmt(dayNet)}</span>
                            </div>
                            {g.items.map((t) => {
                                const loan = t.tags.some((tag) => tag.startsWith('loan:') || tag.startsWith('loan-out:'));
                                const tags = t.tags.filter((tag) => !isInternalTag(tag) && !(loan && tag === 'transferencia'));
                                return (
                                <div key={t.id} className="flex items-center gap-3.5 border-b border-border px-5 py-3 last:border-b-0">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-alt">
                                        <EmojiOrIcon value={t.category} map={CATEGORY_ICON_MAP} className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-[15px] font-semibold">{(loan && t.description) || t.subcategory || t.category}</div>
                                        <div className="text-xs text-text-soft">
                                            {accountName(t.account_id)}
                                            {t.time ? ` · ${t.time.slice(0, 5)}` : ''}
                                        </div>
                                        {tags.length > 0 && (
                                            <div className="mt-1 flex flex-wrap gap-1">
                                                {tags.map((tag) => (
                                                    <span key={tag} className="rounded-full border border-border bg-surface-alt px-2 py-0.5 text-[11px] text-text-soft">
                                                        {tag === 'alexa' ? 'Desde Alexa' : tag.startsWith('cuotas:') ? `${tag.slice(7)} cuotas` : tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className={`font-mono text-[15px] font-bold ${t.amount < 0 ? 'text-negative' : 'text-positive'}`}>
                                        {fmt(t.amount)}
                                    </div>
                                    <button onClick={() => setModalTx(t)} className="p-1.5 text-text-soft hover:text-text" title="Editar">
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => setConfirmDeleteId(t.id)} className="p-1.5 text-text-soft hover:text-negative" title="Eliminar">
                                        <XIcon />
                                    </button>
                                </div>
                            );
                            })}
                        </div>
                    );
                })}
            </div>

            {modalTx !== null && (
                <TransactionModal
                    transaction={modalTx === 'new' ? null : modalTx}
                    accounts={accounts}
                    envelopes={envelopes}
                    onClose={() => setModalTx(null)}
                />
            )}
            {confirmDeleteId && (
                <ConfirmModal
                    message="¿Eliminar este movimiento?"
                    onConfirm={() => handleDelete(confirmDeleteId)}
                    onCancel={() => setConfirmDeleteId(null)}
                />
            )}
        </div>
    );
}