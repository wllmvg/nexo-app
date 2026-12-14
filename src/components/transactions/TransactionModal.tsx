'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createTransaction, updateTransaction, type ActionState } from '@/lib/actions/transactions';
import { useCategories, usePrefs } from '@/components/shared/PrefsProvider';
import { isInternalTag } from '@/lib/transactions-utils';
import type { Account, Envelope, Transaction, TxType } from '@/lib/database.types';
import { installmentsOf } from '@/lib/card-installments';
import { Modal } from '@/components/shared/Modal';

function SubmitButton({ label }: { label: string }) {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="btn-primary px-4 py-2.5 text-sm"
        >
            {pending ? 'Guardando…' : label}
        </button>
    );
}

function todayLocal() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function nowLocal() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function TransactionModal({
    transaction,
    defaultType,
    accounts,
    envelopes,
    onClose,
}: {
    transaction: Transaction | null;
    defaultType?: TxType;
    accounts: Account[];
    envelopes: Envelope[];
    onClose: () => void;
}) {
    const isEdit = !!transaction;
    const [state, formAction] = useFormState<ActionState, FormData>(
        isEdit ? updateTransaction : createTransaction,
        null
    );
    const justSubmitted = useRef(false);

    const [type, setType] = useState<TxType>(transaction?.type ?? defaultType ?? 'gasto');
    const categories = useCategories(type, transaction?.type === type ? transaction.category : undefined);
    const { defaultAccountId } = usePrefs();
    const categoryKeys = Object.keys(categories);
    const [category, setCategory] = useState<string>(transaction?.category ?? categoryKeys[0] ?? '');
    const subcatOptions = categories[category] ?? [];
    const [subcategory, setSubcategory] = useState(transaction?.subcategory ?? subcatOptions[0] ?? '');
    const [pickedId, setAccountId] = useState(transaction?.account_id ?? (accounts.some((a) => a.id === defaultAccountId) ? defaultAccountId : accounts[0]?.id) ?? '');
    // Una tarjeta no recibe ingresos (se paga con una transferencia). Los que ya estaban ahí se pueden editar.
    const options = type === 'ingreso' ? accounts.filter((a) => a.type !== 'credito' || a.id === transaction?.account_id) : accounts;
    const accountId = options.some((a) => a.id === pickedId) ? pickedId : options[0]?.id ?? '';
    const [envelopeId, setEnvelopeId] = useState(transaction?.envelope_id ?? '');

    // Un apartado solo se puede usar para pagar algo de LA MISMA cuenta de la
    // que salió esa plata al apartarla - si no, "Tienes" quedaría descuadrado
    // (verías el gasto restado de una cuenta, pero el apartado que se supone
    // que lo cubre estaría ligado a otra).
    const matchingEnvelopes = envelopes.filter((e) => e.account_id === accountId);

    useEffect(() => {
        if (envelopeId && !matchingEnvelopes.some((e) => e.id === envelopeId)) setEnvelopeId('');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accountId]);

    useEffect(() => {
        if (type !== 'gasto') setEnvelopeId('');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type]);

    // Si cambia el tipo (Gasto/Ingreso), la categoría anterior puede no existir
    // en la nueva lista - se corrige sola en vez de dejar un valor inválido
    // seleccionado (este era justo el bug que arreglamos en el prototipo).
    useEffect(() => {
        if (!categoryKeys.includes(category)) setCategory(categoryKeys[0] ?? '');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type]);

    useEffect(() => {
        if (!subcatOptions.includes(subcategory)) setSubcategory(subcatOptions[0] ?? '');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [category, type]);

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    return (
        <Modal onClose={onClose}>
            <h2 className="mb-4 font-display text-lg font-semibold">
                {isEdit ? 'Editar movimiento' : 'Nuevo movimiento'}
            </h2>

            <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                {transaction && <input type="hidden" name="id" value={transaction.id} />}
                <input type="hidden" name="type" value={type} />

                <div className="flex gap-2 rounded-sm bg-surface-alt p-1">
                    <button
                        type="button"
                        onClick={() => setType('gasto')}
                        className={`flex-1 rounded-sm py-2 text-sm font-semibold ${type === 'gasto' ? 'bg-negative text-surface' : 'text-text-soft'}`}
                    >
                        Gasto
                    </button>
                    <button
                        type="button"
                        onClick={() => setType('ingreso')}
                        className={`flex-1 rounded-sm py-2 text-sm font-semibold ${type === 'ingreso' ? 'bg-positive text-surface' : 'text-text-soft'}`}
                    >
                        Ingreso
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Categoría</label>
                        <select
                            name="category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="input"
                        >
                            {categoryKeys.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Subcategoría</label>
                        <select
                            name="subcategory"
                            value={subcategory}
                            onChange={(e) => setSubcategory(e.target.value)}
                            className="input"
                        >
                            {subcatOptions.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Cuenta</label>
                    <select
                        name="accountId"
                        required
                        value={accountId}
                        onChange={(e) => setAccountId(e.target.value)}
                        className="input"
                    >
                        {options.length === 0 && <option value="">Agrega una cuenta primero</option>}
                        {options.map((a) => (
                            <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                    </select>
                    {type === 'ingreso' && accounts.some((a) => a.type === 'credito') && (
                        <p className="mt-1 text-xs text-text-soft">Para pagar una tarjeta usa Transferencia.</p>
                    )}
                </div>

                {type === 'gasto' && accounts.find((a) => a.id === accountId)?.type === 'credito' && (
                    <label className="block text-xs font-semibold text-text-soft">
                        Cuotas
                        <input
                            name="installments"
                            type="number"
                            min="1"
                            max="48"
                            step="1"
                            required
                            defaultValue={installmentsOf(transaction?.tags ?? [])}
                            className="input mt-1"
                        />
                    </label>
                )}

                {type === 'gasto' && matchingEnvelopes.length > 0 && (
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">¿Sale de un ahorro o de plata separada?</label>
                        <select
                            name="envelopeId"
                            value={envelopeId}
                            onChange={(e) => setEnvelopeId(e.target.value)}
                            className="input"
                        >
                            <option value="">No, de la cuenta normal</option>
                            {matchingEnvelopes.map((e) => (
                                <option key={e.id} value={e.id}>{e.name}</option>
                            ))}
                        </select>
                        <p className="mt-1 text-[11px] text-text-soft">
                            Si eliges uno, el gasto sale de ahí y no vuelve a restar de &quot;Tienes&quot; (ya se había
                            descontado al guardarlo).
                        </p>
                    </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Valor</label>
                        <input
                            name="amount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            defaultValue={transaction ? Math.abs(transaction.amount) : undefined}
                            placeholder="0.00"
                            className="input"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Fecha</label>
                        <input
                            name="date"
                            type="date"
                            required
                            defaultValue={transaction?.date ?? todayLocal()}
                            className="input"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Hora</label>
                        <input
                            name="time"
                            type="time"
                            defaultValue={transaction?.time ?? nowLocal()}
                            className="input"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Etiquetas</label>
                        <input
                            name="tags"
                            type="text"
                            defaultValue={transaction?.tags?.filter((t) => !t.startsWith('cuotas:') && !isInternalTag(t)).join(', ')}
                            placeholder="separadas, por, comas"
                            className="input"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Descripción (opcional)</label>
                    <input
                        name="description"
                        type="text"
                        defaultValue={transaction?.description}
                        placeholder="Ej: almuerzo con amigos"
                        className="input"
                    />
                </div>

                {state?.error && <p className="text-sm text-negative">{state.error}</p>}

                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">
                        Cancelar
                    </button>
                    <SubmitButton label={isEdit ? 'Guardar cambios' : 'Guardar'} />
                </div>
            </form>
        </Modal>
    );
}