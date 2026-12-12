'use client';

import { useState, type CSSProperties } from 'react';
import { createSplitTransaction } from '@/lib/actions/split';
import { useCategories, usePrefs } from '@/components/shared/PrefsProvider';
import { formatCurrency } from '@/lib/format';
import { CheckIcon } from '@/components/icons';
import type { Account, Profile } from '@/lib/database.types';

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
    // Si nadie tiene ingresos configurados, cae a 50/50 por defecto - no hay
    // con qué calcular proporción.
    const autoPctMine = totalIncome > 0 ? (myMonthlyIncome / totalIncome) * 100 : 50;

    const [amount, setAmount] = useState('');
    const EXPENSE_CATEGORY_KEYS = Object.keys(useCategories('gasto'));
    const { splitDefault, defaultAccountId } = usePrefs();
    const [category, setCategory] = useState(EXPENSE_CATEGORY_KEYS[0] ?? '');
    const [description, setDescription] = useState('');
    const [accountId, setAccountId] = useState((accounts.some((a) => a.id === defaultAccountId) ? defaultAccountId : accounts[0]?.id) ?? '');
    const [how, setHow] = useState<'sueldo' | 'mitad' | 'mano'>(splitDefault);
    const [manualPct, setManualPct] = useState(50);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const pctMine = how === 'sueldo' ? autoPctMine : how === 'mitad' ? 50 : manualPct;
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
            setSuccess(`Listo - se registró tu parte (${fmt(myShare)}) en tu cuenta.`);
            setAmount('');
            setDescription('');
            setHow(splitDefault);
        }
    }

    const step = (n: number, title: string) => (
        <h2 className="flex items-center gap-2.5 font-display text-lg font-semibold">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-alt text-primary">{n}</span>
            {title}
        </h2>
    );
    const card = 'space-y-4 rounded bg-surface border border-border p-5 shadow';
    const label = 'mb-1 block text-xs font-semibold text-text-soft';
    const other = partnerName ?? 'tu pareja';

    return (
        <div className="space-y-4">
            <section className={card}>
                {step(1, 'La compra')}
                <div>
                    <label htmlFor="split-amount" className={label}>¿Cuánto costó?</label>
                    <input id="split-amount" type="number" inputMode="decimal" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className="input text-center text-2xl font-bold" />
                </div>
                <div>
                    <label htmlFor="split-category" className={label}>¿En qué?</label>
                    <select id="split-category" value={category} onChange={(e) => setCategory(e.target.value)} className="input">
                        {EXPENSE_CATEGORY_KEYS.map((c) => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="split-description" className={label}>Descripción (opcional)</label>
                    <input id="split-description" type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ej: mercado del mes" className="input" />
                </div>
            </section>

            <section className={card}>
                {step(2, 'El reparto')}
                <div className="flex flex-wrap gap-2" role="group" aria-label="Cómo dividir">
                    {([['sueldo', 'Según lo que ganan'], ['mitad', 'Mitad y mitad'], ['mano', 'A mi manera']] as const).map(([key, text]) => (
                        <button key={key} type="button" aria-pressed={how === key} onClick={() => setHow(key)} className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${how === key ? 'border-primary bg-primary text-surface' : 'border-border text-text-soft'}`}>
                            {text}
                        </button>
                    ))}
                </div>
                {how === 'sueldo' && totalIncome <= 0 && (
                    <p className="text-xs text-text-soft">Todavía no hay ingresos configurados, así que se divide mitad y mitad.</p>
                )}
                {how === 'mano' ? (
                    <input type="range" min={0} max={100} value={manualPct} onChange={(e) => setManualPct(Number(e.target.value))} className="split-slider" style={sliderStyle} aria-label="Tu porcentaje" />
                ) : (
                    <div className="flex h-2.5 overflow-hidden rounded-full bg-person-b">
                        <div className="bg-person-a" style={{ width: `${pctMine}%` }} />
                    </div>
                )}
                <div className="flex justify-between gap-3">
                    <div>
                        <div className="text-xs text-text-soft">Te toca ({pctMine.toFixed(0)}%)</div>
                        <div className="font-mono text-2xl font-extrabold">{fmt(myShare)}</div>
                    </div>
                    <div className="text-right">
                        <div className="text-xs text-text-soft">A {other} ({pctPartner.toFixed(0)}%)</div>
                        <div className="font-mono text-2xl font-extrabold">{fmt(partnerShare)}</div>
                    </div>
                </div>
            </section>

            <section className={card}>
                {step(3, 'Guardar')}
                <div>
                    <label htmlFor="split-account" className={label}>¿De qué cuenta pagas tu parte?</label>
                    <select id="split-account" value={accountId} onChange={(e) => setAccountId(e.target.value)} className="input">
                        {accounts.length === 0 && <option value="">Agrega una cuenta primero</option>}
                        {accounts.map((a) => (
                            <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                    </select>
                </div>
                {error && <p role="alert" className="text-sm text-negative">{error}</p>}
                {success && <p role="status" className="flex items-center gap-1.5 text-sm text-positive"><CheckIcon className="h-4 w-4" /> {success}</p>}
                <button onClick={handleSubmit} disabled={pending} className="w-full btn-primary py-3 text-sm">
                    {pending ? 'Guardando…' : `Guardar mi parte: ${fmt(myShare)}`}
                </button>
                <p className="text-center text-xs text-text-soft">{partnerName ?? 'Tu pareja'} guarda la suya desde su cuenta.</p>
            </section>
        </div>
    );
}
