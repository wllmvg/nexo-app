'use client';

import { useState, type ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons';

export type SettingsSection = { title: string; desc: string; content: ReactNode };

// PC: menú lateral. Móvil: lista y se entra a cada sección. Todas quedan
// montadas (solo se ocultan) para no perder, p. ej., la clave de Alexa recién generada.
export function SettingsShell({ sections, header }: { sections: SettingsSection[]; header: ReactNode }) {
    const [open, setOpen] = useState<number | null>(null);
    const current = open ?? 0;

    return (
        <div className="lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start lg:gap-5">
            <nav aria-label="Secciones de configuración" className={open === null ? 'block' : 'hidden lg:block'}>
                <div className="mb-3 lg:hidden">{header}</div>
                <ul className="divide-y divide-border rounded border border-border bg-surface px-2 shadow lg:flex lg:flex-col lg:gap-1 lg:divide-y-0 lg:border-0 lg:bg-transparent lg:px-0 lg:shadow-none">
                    {sections.map((s, i) => (
                        <li key={s.title}>
                            <button
                                type="button"
                                onClick={() => setOpen(i)}
                                aria-current={i === current ? 'true' : undefined}
                                className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-sm px-2 text-left lg:min-h-11 lg:px-3 ${i === current ? 'lg:bg-primary lg:text-surface' : 'lg:hover:bg-surface-alt'}`}
                            >
                                <span>
                                    <span className="block font-semibold">{s.title}</span>
                                    <span className="block text-xs text-text-soft lg:hidden">{s.desc}</span>
                                </span>
                                <ChevronRightIcon className="h-4 w-4 shrink-0 lg:hidden" />
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className={`min-w-0 ${open === null ? 'hidden lg:block' : 'block'}`}>
                <button type="button" onClick={() => setOpen(null)} className="mb-3 flex min-h-11 items-center gap-1.5 font-semibold text-primary-dark lg:hidden">
                    <ChevronLeftIcon className="h-4 w-4" /> Volver
                </button>
                {sections.map((s, i) => (
                    <section key={s.title} aria-label={s.title} className={`flex-col gap-4 ${i === current ? 'flex' : 'hidden'}`}>
                        {s.content}
                    </section>
                ))}
            </div>
        </div>
    );
}
