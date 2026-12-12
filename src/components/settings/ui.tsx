'use client';

import { useState, type ReactNode } from 'react';

// Piezas de Configuración: una tarjeta por sección y dentro filas con título,
// explicación y un control a la derecha.
export const action = 'inline-flex min-h-10 items-center justify-center rounded-[10px] bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] px-3.5 text-sm font-bold text-primary disabled:opacity-60';
export const danger = `${action} !text-negative`;
export const field = 'min-h-10 max-w-full rounded-[10px] border border-border bg-surface px-2.5 text-sm';

export function Card({ title, desc, children }: { title: string; desc: string; children: ReactNode }) {
    return (
        <div className="rounded-[18px] border border-border bg-surface p-[18px] shadow">
            <h2 className="font-display text-lg font-bold">{title}</h2>
            <p className="mb-1 text-xs text-text-soft">{desc}</p>
            <div className="divide-y divide-border">{children}</div>
        </div>
    );
}

export function Row({ title, desc, children, below }: { title: string; desc?: ReactNode; children?: ReactNode; below?: ReactNode }) {
    return (
        <div className="py-3">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <div className="min-w-0 flex-[1_1_150px]">
                    <div className="font-bold">{title}</div>
                    {desc && <div className="text-xs text-text-soft">{desc}</div>}
                </div>
                {children}
            </div>
            {below && <div className="mt-3">{below}</div>}
        </div>
    );
}

// Fila que abre su contenido debajo al tocar el botón.
export function Expand({ title, desc, label, tone, children }: { title: string; desc?: ReactNode; label: string; tone?: 'danger'; children: ReactNode }) {
    const [open, setOpen] = useState(false);
    return (
        <Row title={title} desc={desc} below={open ? children : null}>
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={tone === 'danger' ? danger : action}>
                {open ? 'Cerrar' : label}
            </button>
        </Row>
    );
}

export function Switch({ label, on, onChange, disabled }: { label: string; on: boolean; onChange: (next: boolean) => void; disabled?: boolean }) {
    return (
        <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className={`h-7 w-12 shrink-0 rounded-full p-[3px] transition-colors disabled:opacity-60 ${on ? 'bg-primary' : 'bg-border'}`}>
            <span className={`block h-[22px] w-[22px] rounded-full bg-surface transition-transform ${on ? 'translate-x-5' : ''}`} />
        </button>
    );
}

export function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: (readonly [string, string])[] }) {
    return (
        <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={field}>
            {options.map(([v, text]) => (
                <option key={v} value={v}>{text}</option>
            ))}
        </select>
    );
}
