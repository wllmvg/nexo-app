'use client';

import { useEffect, useState } from 'react';
import { DASHBOARD_KEY } from '@/lib/dashboard-key';

const SIZES = [['', 'Normal'], ['112.5%', 'Grande'], ['125%', 'Muy grande']] as const;

// Preferencias de este dispositivo (localStorage), no de la cuenta.
export function TextSizeSection() {
    const [size, setSize] = useState('');
    const [restored, setRestored] = useState(false);
    useEffect(() => setSize(localStorage.getItem('textSize') ?? ''), []);

    function choose(next: string) {
        setSize(next);
        localStorage.setItem('textSize', next);
        document.documentElement.style.fontSize = next;
    }

    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-3 font-display text-base font-semibold">Letra e inicio</h3>
            <div className="mb-2 text-xs font-semibold text-text-soft">Tamaño de letra</div>
            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Tamaño de letra">
                {SIZES.map(([value, label]) => (
                    <button key={label} type="button" aria-pressed={size === value} onClick={() => choose(value)} className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${size === value ? 'border-primary bg-primary text-surface' : 'border-border text-text-soft'}`}>
                        {label}
                    </button>
                ))}
            </div>
            <button
                type="button"
                onClick={() => { localStorage.removeItem(DASHBOARD_KEY); setRestored(true); }}
                className="rounded-sm border border-border bg-surface-alt px-4 py-2.5 text-sm font-semibold"
            >
                Restablecer las tarjetas del inicio
            </button>
            {restored && <p role="status" className="mt-2 text-sm text-positive">Listo, el inicio volvió a su orden original.</p>}
        </div>
    );
}

export function PrivacySection() {
    const [hide, setHide] = useState(true);
    useEffect(() => setHide(localStorage.getItem('showAmounts') !== '1'), []);

    function toggle() {
        localStorage.setItem('showAmounts', hide ? '1' : '0');
        setHide(!hide);
    }

    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h3 className="font-display text-base font-semibold">Ocultar lo ahorrado al abrir</h3>
                    <p className="text-sm text-text-soft">El total de ahorro aparece tapado hasta que tocas el ojo. Solo en este dispositivo.</p>
                </div>
                <button type="button" role="switch" aria-checked={hide} aria-label="Ocultar lo ahorrado al abrir" onClick={toggle} className={`h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors ${hide ? 'bg-primary' : 'bg-border'}`}>
                    <span className={`block h-5 w-5 rounded-full bg-surface transition-transform ${hide ? 'translate-x-5' : ''}`} />
                </button>
            </div>
        </div>
    );
}
