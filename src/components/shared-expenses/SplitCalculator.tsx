'use client';

import { useState, type CSSProperties } from 'react';
import { createSplitTransaction } from '@/lib/actions/split';
import { EXPENSE_CATEGORIES } from '@/lib/categories';
import { formatCurrency } from '@/lib/format';
import { RotateCcwIcon, CheckIcon } from '@/components/icons';
import type { Account, Profile } from '@/lib/database.types';

const EXPENSE_CATEGORY_KEYS = Object.keys(EXPENSE_CATEGORIES);

export function SplitCalculator({
    profile,
    partnerName,
    myMonthlyIncome,
    partnerMonthlyIncome,
    accounts,
}: {
    profile: Profile;
    partnerName: string | null;
    myMonthlyIncome: number;
    partnerMonthlyIncome: number;
    accounts: Account[];
}) {
    const fmt = (n: number) => formatCurrency(n, profile);
    const totalIncome = myMonthlyIncome + partnerMonthlyIncome;
    // Si nadie tiene ingresos configurados, cae a 50/50 por defecto — no hay
    // con qué calcular proporción.
    const autoPctMine = totalIncome > 0 ? (myMonthlyIncome / totalIncome) * 100 : 50;

    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState(EXPENSE_CATEGORY_KEYS[0] ?? '');
    const [description, setDescription] = useState('');
    const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
    const [manualPct, setManualPct] = useState<number | null>(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const pctMine = manualPct ?? autoPctMine;
    const pctPartner = 100 - pctMine;
    const amountNum = parseFloat(amount) || 0;
    const myShare = Math.round(((amountNum * pctMine) / 100) * 100) / 100;
    const partnerShare = Math.round(((amountNum * pctPartner) / 100) * 100) / 100;

    const sliderStyle: CSSProperties = { ['--split-pct-a' as string]: `${pctMine}%` };

    async function handleSubmit() {
        setError(null);
        setSuccess(null);
        if (amountNum <= 0) { setError('Ingresa un monto mayor a cero.'); return; }
        if (!accountId) { setError('Elige una cuenta.'); return; }
        setPending(true);
        const res = await createSplitTransaction({ accountId, category, description, amount: myShare });
        setPending(false);
        if (res.error) {
            setError(res.error);
        } else {
            setSuccess(`Listo — se registró tu parte (${fmt(myShare)}) en tu cuenta.`);
            setAmount('');
            setDescription('');
            setManualPct(null);
        }
    }

    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-1 font-display text-lg font-semibold">Calculadora de gasto compartido</h3>
            <p className="mb-4 text-xs text-text-soft">
                Se divide según cuánto gana cada quien, no 50/50, con base en las fuentes de ingreso de arriba.
                {totalIncome <= 0 && ' Como todavía no hay ingresos configurados, se divide 50/50 por defecto.'}
            </p>

            <div className="mb-4 grid grid-cols-2 gap-3">
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Monto</label>
                    <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0"
                        className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Categoría</label>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                    >
                        {EXPENSE_CATEGORY_KEYS.map((c) => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="mb-4">
                <label className="mb-1 block text-xs font-semibold text-text-soft">Descripción (opcional)</label>
                <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Ej: mercado del mes"
                    className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                />
            </div>

            <div className="mb-2 flex justify-between text-xs">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-person-a" />{profile.name} {pctMine.toFixed(0)}%</span>
                <span className="flex items-center gap-1.5">{partnerName ?? 'Pareja'} {pctPartner.toFixed(0)}%<span className="h-2.5 w-2.5 rounded-full bg-person-b" /></span>
            </div>
            <input
                type="range"
                min={0}
                max={100}
                value={Math.round(pctMine)}
                onChange={(e) => setManualPct(Number(e.target.value))}
                className="split-slider mb-1"
                style={sliderStyle}
            />
            <div className="mb-4 flex items-center justify-between text-[11px] text-text-soft">
                <span>{manualPct !== null ? 'Ajustado a mano' : 'Automático, según ingresos'}</span>
                {manualPct !== null && (
                    <button type="button" onClick={() => setManualPct(null)} className="flex items-center gap-1 font-semibold text-primary-dark">
                        <RotateCcwIcon className="h-3.5 w-3.5" /> Volver a automático
                    </button>
                )}
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-sm bg-surface-alt p-3 text-center">
                    <div className="text-[11px] text-text-soft">Te toca a ti</div>
                    <div className="font-mono text-base font-bold">{fmt(myShare)}</div>
                </div>
                <div className="rounded-sm bg-surface-alt p-3 text-center">
                    <div className="text-[11px] text-text-soft">Le toca a {partnerName ?? 'tu pareja'}</div>
                    <div className="font-mono text-base font-bold">{fmt(partnerShare)}</div>
                </div>
            </div>

            <div className="mb-4">
                <label className="mb-1 block text-xs font-semibold text-text-soft">Registrar tu parte en</label>
                <select
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                >
                    {accounts.length === 0 && <option value="">Agrega una cuenta primero</option>}
                    {accounts.map((a) => (
                        <option key={a.id} value={a.id}>{a.icon} {a.name}</option>
                    ))}
                </select>
            </div>

            {error && <p className="mb-3 text-sm text-negative">{error}</p>}
            {success && <p className="mb-3 flex items-center gap-1.5 text-sm text-positive"><CheckIcon className="h-4 w-4" /> {success}</p>}

            <button
                onClick={handleSubmit}
                disabled={pending}
                className="w-full rounded-sm bg-primary py-2.5 text-sm font-semibold text-surface disabled:opacity-60"
            >
                {pending ? 'Guardando…' : 'Registrar mi parte'}
            </button>
            <p className="mt-2 text-center text-[11px] text-text-soft">
                Solo se registra tu parte en tu cuenta — {partnerName ?? 'tu pareja'} tiene que registrar la suya desde su
                propia sesión (no podemos escribir ahí por ti).
            </p>
        </div>
    );
}