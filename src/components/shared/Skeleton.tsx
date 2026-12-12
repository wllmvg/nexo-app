// Bloques de carga: cada loading.tsx los arma con la forma de su sección.
import type { ReactNode } from 'react';

const rep = (n: number) => Array.from({ length: n }, (_, i) => i);

export function Sk({ className = '' }: { className?: string }) {
    return <div className={`animate-pulse rounded-sm bg-surface-alt motion-reduce:animate-none ${className}`} />;
}

export function SkPage({ children }: { children: ReactNode }) {
    return (
        <div role="status" aria-busy="true" aria-label="Cargando">
            {children}
        </div>
    );
}

export function SkHeader({ button = true }: { button?: boolean }) {
    return (
        <div className="mb-6 flex items-center justify-between gap-3">
            <div className="space-y-2">
                <Sk className="h-7 w-44" />
                <Sk className="h-4 w-64 max-w-full" />
            </div>
            {button && <Sk className="h-10 w-36 shrink-0 rounded" />}
        </div>
    );
}

export function SkTabs({ n = 2 }: { n?: number }) {
    return <Sk className={`mb-5 h-11 rounded ${n > 2 ? 'max-w-md' : 'max-w-xs'}`} />;
}

export function SkCard({ className = '', children }: { className?: string; children?: ReactNode }) {
    return <div className={`rounded border border-border bg-surface p-4 shadow ${className}`}>{children}</div>;
}

export function SkStats({ n = 4 }: { n?: number }) {
    return (
        <div className={`mb-5 grid grid-cols-2 gap-4 ${n === 4 ? 'sm:grid-cols-4' : n === 3 ? 'sm:grid-cols-3' : ''}`}>
            {rep(n).map((i) => (
                <SkCard key={i} className="space-y-3">
                    <Sk className="h-3.5 w-20" />
                    <Sk className="h-7 w-28" />
                </SkCard>
            ))}
        </div>
    );
}

// Fila: avatar + dos líneas + monto a la derecha (transacciones, deudas, recordatorios).
export function SkRows({ n = 8 }: { n?: number }) {
    return (
        <SkCard className="divide-y divide-border p-0">
            {rep(n).map((i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3">
                    <Sk className="h-10 w-10 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <Sk className="h-4 w-1/2 max-w-[220px]" />
                        <Sk className="h-3 w-1/3 max-w-[140px]" />
                    </div>
                    <Sk className="h-5 w-20" />
                </div>
            ))}
        </SkCard>
    );
}

// Tarjetas con título, monto y barra de progreso (presupuestos, metas, ahorro).
export function SkProgressGrid({ n = 6, cols = 'sm:grid-cols-2 lg:grid-cols-3' }: { n?: number; cols?: string }) {
    return (
        <div className={`grid grid-cols-1 gap-3.5 ${cols}`}>
            {rep(n).map((i) => (
                <SkCard key={i} className="space-y-3">
                    <div className="flex items-center gap-3">
                        <Sk className="h-10 w-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                            <Sk className="h-4 w-2/3" />
                            <Sk className="h-3 w-1/3" />
                        </div>
                    </div>
                    <Sk className="h-2.5 w-full rounded-full" />
                    <div className="flex justify-between">
                        <Sk className="h-4 w-20" />
                        <Sk className="h-4 w-16" />
                    </div>
                </SkCard>
            ))}
        </div>
    );
}

// Tarjetas de crédito: proporción de tarjeta física.
export function SkBankCards({ n = 3 }: { n?: number }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rep(n).map((i) => (
                <div key={i} className="flex aspect-[1.6] animate-pulse flex-col justify-between rounded bg-surface-alt p-5 motion-reduce:animate-none">
                    <div className="flex justify-between">
                        <Sk className="h-5 w-28 bg-border" />
                        <Sk className="h-5 w-10 bg-border" />
                    </div>
                    <div className="space-y-2">
                        <Sk className="h-7 w-36 bg-border" />
                        <Sk className="h-3 w-24 bg-border" />
                    </div>
                </div>
            ))}
        </div>
    );
}

// Pagaré: nombre, tres datos, perforación, total y botón.
export function SkNotes({ n = 3 }: { n?: number }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rep(n).map((i) => (
                <SkCard key={i} className="space-y-3 p-[18px]">
                    <div className="flex items-center gap-3">
                        <Sk className="h-11 w-11 rounded-full" />
                        <div className="flex-1 space-y-2">
                            <Sk className="h-4 w-2/3" />
                            <Sk className="h-3 w-1/2" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Sk className="h-3.5 w-full" />
                        <Sk className="h-3.5 w-full" />
                        <Sk className="h-3.5 w-full" />
                    </div>
                    <div className="-mx-[18px] border-t-2 border-dashed border-border" />
                    <div className="flex justify-between">
                        <Sk className="h-5 w-20" />
                        <Sk className="h-7 w-28" />
                    </div>
                    <Sk className="h-10 w-full rounded" />
                </SkCard>
            ))}
        </div>
    );
}

export function SkChart({ className = 'h-64' }: { className?: string }) {
    return (
        <SkCard className="space-y-4">
            <Sk className="h-4 w-40" />
            <Sk className={`w-full ${className}`} />
        </SkCard>
    );
}

// Sobre: solapa, cifra grande, barra y botones.
export function SkEnvelopes({ n = 3 }: { n?: number }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rep(n).map((i) => (
                <SkCard key={i} className="overflow-hidden p-0">
                    <Sk className="h-16 w-full rounded-none [clip-path:polygon(0_0,100%_0,50%_100%)]" />
                    <div className="flex flex-col items-center gap-3 px-4 pb-4 pt-2">
                        <Sk className="h-4 w-1/2" />
                        <Sk className="h-8 w-2/3" />
                        <Sk className="h-2.5 w-full rounded-full" />
                        <Sk className="h-3.5 w-1/2" />
                        <Sk className="h-10 w-full rounded" />
                    </div>
                </SkCard>
            ))}
        </div>
    );
}
