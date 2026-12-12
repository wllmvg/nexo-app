'use client';

import { useState, type ReactNode } from 'react';
import { AVATAR_ICON_MAP, ChevronLeftIcon, ChevronRightIcon, EmojiOrIcon } from '@/components/icons';

export type SettingsSection = { title: string; desc: string; content: ReactNode };

// PC: menú lateral. Móvil: perfil, lista y se entra a cada sección. Todas quedan
// montadas (solo se ocultan) para no perder lo que esté a medias.
export function SettingsShell({ sections, header }: { sections: SettingsSection[]; header: { name: string; email: string; mark: string } }) {
    const [open, setOpen] = useState<number | null>(null);
    const current = open ?? 0;

    return (
        <div>
            <h1 className={`mb-4 font-display text-2xl font-extrabold ${open === null ? '' : 'hidden lg:block'}`}>Configuración</h1>
            <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-[18px]">
                <nav aria-label="Secciones de configuración" className={open === null ? 'block' : 'hidden lg:block'}>
                    <div className="mb-4 flex items-center gap-3.5 rounded-[18px] border border-border bg-surface p-[18px] shadow lg:hidden">
                        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-primary text-surface">
                            <EmojiOrIcon value={header.mark} map={AVATAR_ICON_MAP} className="h-6 w-6" />
                        </span>
                        <span className="min-w-0">
                            <span className="block font-bold">{header.name}</span>
                            <span className="block break-all text-xs text-text-soft">{header.email}</span>
                        </span>
                    </div>
                    <ul className="rounded-[18px] border border-border bg-surface p-2 shadow lg:flex lg:flex-col lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
                        {sections.map((s, i) => (
                            <li key={s.title} className="border-b border-border last:border-b-0 lg:border-0">
                                <button
                                    type="button"
                                    onClick={() => setOpen(i)}
                                    aria-current={i === current ? 'true' : undefined}
                                    className={`flex min-h-[62px] w-full items-center justify-between gap-3 px-3 text-left lg:min-h-11 lg:rounded-[10px] ${i === current ? 'lg:bg-primary lg:text-surface' : 'lg:hover:bg-surface-alt'}`}
                                >
                                    <span>
                                        <span className="block font-semibold max-lg:font-bold">{s.title}</span>
                                        <span className="block text-xs text-text-soft lg:hidden">{s.desc}</span>
                                    </span>
                                    <ChevronRightIcon className="h-4 w-4 shrink-0 lg:hidden" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className={`min-w-0 ${open === null ? 'hidden lg:block' : 'block'}`}>
                    <button type="button" onClick={() => setOpen(null)} className="mb-3 flex min-h-11 items-center gap-1.5 rounded-[10px] bg-surface-alt px-3.5 text-sm font-bold text-primary lg:hidden">
                        <ChevronLeftIcon className="h-4 w-4" /> Volver
                    </button>
                    {sections.map((s, i) => (
                        <section key={s.title} aria-label={s.title} className={i === current ? 'block' : 'hidden'}>
                            {s.content}
                        </section>
                    ))}
                </div>
            </div>
        </div>
    );
}
