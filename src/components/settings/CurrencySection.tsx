'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateCurrency } from '@/lib/actions/settings';
import { formatCurrency } from '@/lib/format';
import type { CurrencyDecimals, Profile } from '@/lib/database.types';

export function CurrencySection({ profile }: { profile: Profile }) {
    const router = useRouter();
    const [symbol, setSymbol] = useState(profile.currency_symbol);
    const [decimals, setDecimals] = useState<CurrencyDecimals>(profile.currency_decimals);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function apply(nextSymbol: string, nextDecimals: CurrencyDecimals) {
        setPending(true);
        setError(null);
        const formData = new FormData();
        formData.set('symbol', nextSymbol);
        formData.set('decimals', String(nextDecimals));
        const res = await updateCurrency(null, formData);
        setPending(false);
        if (res?.error) setError(res.error);
        else router.refresh();
    }

    function toggleDecimals() {
        const next: CurrencyDecimals = decimals > 0 ? 0 : 2;
        setDecimals(next);
        apply(symbol, next);
    }
    function saveSymbol() {
        apply(symbol, decimals);
    }

    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-3 font-display text-base font-semibold">Formato de moneda y números</h3>
            <div className="mb-4 flex items-end gap-3">
                <div className="flex-1">
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Símbolo</label>
                    <input
                        value={symbol}
                        onChange={(e) => setSymbol(e.target.value)}
                        maxLength={5}
                        className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                    />
                </div>
                <button
                    type="button"
                    onClick={saveSymbol}
                    disabled={pending}
                    className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface disabled:opacity-60"
                >
                    Guardar
                </button>
            </div>
            <div className="flex items-center justify-between rounded-sm bg-surface-alt p-3">
                <div>
                    <div className="text-sm font-semibold">Mostrar decimales</div>
                    <div className="text-xs text-text-soft">
                        Ej: {formatCurrency(50000, { currency_symbol: symbol, currency_decimals: decimals })} —{' '}
                        {decimals > 0 ? 'con decimales' : 'sin decimales'}
                    </div>
                </div>
                <button
                    type="button"
                    onClick={toggleDecimals}
                    disabled={pending}
                    className={`h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors disabled:opacity-60 ${decimals > 0 ? 'bg-primary' : 'bg-border'}`}
                >
                    <span className={`block h-5 w-5 rounded-full bg-surface transition-transform ${decimals > 0 ? 'translate-x-5' : ''}`} />
                </button>
            </div>
            {error && <p className="mt-3 text-sm text-negative">{error}</p>}
        </div>
    );
}