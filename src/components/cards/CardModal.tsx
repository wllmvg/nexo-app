'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createAccount, type ActionState } from '@/lib/actions/accounts';
import { formatCurrency } from '@/lib/format';
import { cardGradient } from '@/lib/card-style';
import { CardTermsFields } from './CardTermsFields';
import { Modal } from '@/components/shared/Modal';
import type { Profile } from '@/lib/database.types';

// Colores oscuros pensados para texto blanco encima (la tarjeta siempre se
// pinta con cardGradient, que los oscurece aún más).
const CARD_COLORS = ['#3b5bdb', '#0f7b55', '#7c3aed', '#c2253f', '#e08a1e', '#2d3748'];

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button type="submit" disabled={pending} className="btn-primary px-4 py-2.5 text-sm">
            {pending ? 'Guardando…' : 'Crear tarjeta'}
        </button>
    );
}

// Modal propio de "Nueva tarjeta de crédito": un solo propósito, con vista
// previa viva. Guarda con la misma acción que las cuentas (type = credito).
export function CardModal({
    profile,
    onClose,
}: {
    profile: Pick<Profile, 'currency_symbol' | 'currency_decimals'>;
    onClose: () => void;
}) {
    const [state, formAction] = useFormState<ActionState, FormData>(createAccount, null);
    const justSubmitted = useRef(false);
    const [name, setName] = useState('');
    const [limit, setLimit] = useState('');
    const [used, setUsed] = useState('');
    const [color, setColor] = useState(CARD_COLORS[0]!);

    useEffect(() => {
        if (justSubmitted.current && state === null) onClose();
        justSubmitted.current = false;
    }, [state, onClose]);

    const fmt = (n: number) => formatCurrency(n, profile);
    const limitN = Math.max(0, parseFloat(limit) || 0);
    const usedN = Math.max(0, parseFloat(used) || 0);
    const pct = limitN ? Math.min(100, (usedN / limitN) * 100) : 0;
    const label = 'mb-1 block text-sm font-semibold';
    const help = 'mt-1 text-[13px] text-text-soft';

    return (
        <Modal onClose={onClose}>
            <h2 className="mb-4 font-display text-xl font-bold">Nueva tarjeta de crédito</h2>

            <div
                className="relative mb-4 flex min-h-[140px] flex-col justify-between overflow-hidden rounded-[18px] p-4 text-white"
                style={{ background: cardGradient(color) }}
            >
                <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
                <div className="font-display text-base font-semibold">{name || 'Tu tarjeta'}</div>
                <div>
                    <div className="text-sm opacity-90">Debes</div>
                    <div className="font-display text-2xl font-extrabold">{fmt(usedN)}</div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/25">
                        <div className="h-full rounded-full bg-white transition-[width]" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-1.5 text-sm opacity-90">
                        {limitN ? `Cupo disponible: ${fmt(Math.max(0, limitN - usedN))} de ${fmt(limitN)}` : 'Cupo disponible: define el cupo'}
                    </div>
                </div>
            </div>

            <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-3.5">
                <input type="hidden" name="type" value="credito" />
                <input type="hidden" name="icon" value="💳" />
                <input type="hidden" name="color" value={color} />

                <div>
                    <label htmlFor="card-name" className={label}>Nombre de la tarjeta</label>
                    <input id="card-name" name="name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Visa Bancolombia" className="input" />
                </div>

                <div>
                    <label htmlFor="card-limit" className={label}>Cupo total</label>
                    <input id="card-limit" name="creditLimit" type="number" min="0" step="0.01" inputMode="decimal" value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="0" className="input" />
                    <p className={help}>Lo que el banco te aprobó para gastar.</p>
                </div>

                <div>
                    <label htmlFor="card-used" className={label}>Lo que ya has gastado</label>
                    <input id="card-used" name="initialBalance" type="number" min="0" step="0.01" inputMode="decimal" value={used} onChange={(e) => setUsed(e.target.value)} placeholder="0" className="input" />
                    <p className={help}>Deuda actual de la tarjeta. Déjalo en 0 si es nueva.</p>
                </div>

                <CardTermsFields />

                <div>
                    <span className={label}>Color</span>
                    <div className="flex flex-wrap gap-2.5">
                        {CARD_COLORS.map((c, i) => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setColor(c)}
                                aria-label={`Color ${i + 1}`}
                                aria-pressed={color === c}
                                style={{ background: c }}
                                className={`h-9 w-9 rounded-full border-[3px] ${color === c ? 'border-text' : 'border-transparent'}`}
                            />
                        ))}
                    </div>
                </div>

                {state?.error && <p className="text-sm text-negative">{state.error}</p>}

                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="px-3 py-2.5 text-sm font-semibold text-text-soft">Cancelar</button>
                    <SubmitButton />
                </div>
            </form>
        </Modal>
    );
}
