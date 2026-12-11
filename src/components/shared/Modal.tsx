'use client';

import { useEffect, useRef } from 'react';

// Fondo + tarjeta comunes a todos los modales: cierra con Escape, se anuncia
// como diálogo y devuelve el foco a donde estaba al cerrarse.
// shortcut: no atrapa el foco con Tab dentro del modal; agregarlo si alguien
// navega la app solo con teclado.
export function Modal({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;

    useEffect(() => {
        const previous = document.activeElement as HTMLElement | null;
        ref.current?.focus();
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current();
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('keydown', onKey);
            previous?.focus();
        };
    }, []);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4 animate-fade-in">
            <div
                ref={ref}
                role="dialog"
                aria-modal="true"
                tabIndex={-1}
                className="my-8 w-full max-w-sm rounded border border-border bg-surface p-6 outline-none animate-scale-in"
            >
                {children}
            </div>
        </div>
    );
}
