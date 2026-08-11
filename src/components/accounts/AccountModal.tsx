'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createAccount, updateAccount, type ActionState } from '@/lib/actions/accounts';
import { ACCOUNT_COLORS, ACCOUNT_ICONS } from '@/lib/categories';
import { EmojiOrIcon, ACCOUNT_ICON_MAP } from '@/components/icons';
import type { Account, AccountType } from '@/lib/database.types';

function SubmitButton({ label }: { label: string }) {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface disabled:opacity-60"
        >
            {pending ? 'Guardando…' : label}
        </button>
    );
}

export function AccountModal({
    account,
    defaultType,
    onClose,
}: {
    account: Account | null;
    defaultType?: AccountType;
    onClose: () => void;
}) {
    const isEdit = !!account;
    const [state, formAction] = useFormState<ActionState, FormData>(isEdit ? updateAccount : createAccount, null);
    const justSubmitted = useRef(false);

    const [type, setType] = useState<AccountType>(account?.type ?? defaultType ?? 'debito');
    const [icon, setIcon] = useState(account?.icon ?? (type === 'credito' ? '💳' : '🏦'));
    const [color, setColor] = useState(account?.color ?? ACCOUNT_COLORS[0]);

    // Cierra el modal solo, apenas la acción termina SIN error (state===null
    // otra vez, pero después de haber enviado el formulario al menos una vez).
    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
            <div className="my-8 w-full max-w-sm rounded bg-surface border border-border p-6 animate-scale-in">
                <h2 className="mb-4 font-display text-lg font-semibold">{isEdit ? 'Editar cuenta' : 'Nueva cuenta'}</h2>

                <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                    {account && <input type="hidden" name="id" value={account.id} />}
                    <input type="hidden" name="type" value={type} />
                    <input type="hidden" name="icon" value={icon} />
                    <input type="hidden" name="color" value={color} />

                    {!isEdit && (
                        <div className="flex gap-2 rounded-sm bg-surface-alt p-1">
                            <button
                                type="button"
                                onClick={() => setType('debito')}
                                className={`flex-1 rounded-sm py-2 text-sm font-semibold ${type === 'debito' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                            >
                                Cuenta
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('credito')}
                                className={`flex-1 rounded-sm py-2 text-sm font-semibold ${type === 'credito' ? 'bg-primary text-surface' : 'text-text-soft'}`}
                            >
                                Deuda / crédito
                            </button>
                        </div>
                    )}

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Nombre</label>
                        <input
                            name="name"
                            type="text"
                            required
                            defaultValue={account?.name}
                            placeholder="Ej: Banco, Nequi, Tarjeta..."
                            className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Ícono</label>
                        <div className="flex flex-wrap gap-2">
                            {ACCOUNT_ICONS.map((e) => (
                                <button
                                    key={e}
                                    type="button"
                                    onClick={() => setIcon(e)}
                                    className={`flex h-9 w-9 items-center justify-center rounded-sm border ${icon === e ? 'border-primary bg-surface-alt' : 'border-border'}`}
                                >
                                    <EmojiOrIcon value={e} map={ACCOUNT_ICON_MAP} className="h-[18px] w-[18px]" />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-text-soft">Color</label>
                        <div className="flex flex-wrap gap-2">
                            {ACCOUNT_COLORS.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setColor(c)}
                                    style={{ background: c }}
                                    aria-label={c}
                                    className={`h-7 w-7 rounded-full border-2 ${color === c ? 'border-text' : 'border-transparent'}`}
                                />
                            ))}
                        </div>
                    </div>

                    {!isEdit && (
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-text-soft">
                                {type === 'credito' ? 'Cuánto debes' : 'Saldo inicial'}
                            </label>
                            <input
                                name="initialBalance"
                                type="number"
                                step="0.01"
                                placeholder="0"
                                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                            />
                        </div>
                    )}

                    {type === 'credito' && (
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-text-soft">Cupo de crédito (opcional)</label>
                            <input
                                name="creditLimit"
                                type="number"
                                step="0.01"
                                defaultValue={account?.credit_limit ?? undefined}
                                placeholder="0"
                                className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                            />
                        </div>
                    )}

                    {state?.error && <p className="text-sm text-negative">{state.error}</p>}

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">
                            Cancelar
                        </button>
                        <SubmitButton label={isEdit ? 'Guardar cambios' : 'Crear cuenta'} />
                    </div>
                </form>
            </div>
        </div>
    );
}