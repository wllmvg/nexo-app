import { formatCurrency } from '@/lib/format';
import { StatCard } from '@/components/dashboard/StatCard';
import type { Profile } from '@/lib/database.types';
import type { MonthSavings } from '@/lib/data/savings';

const MONTH_NAMES = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
function monthLabel(monthStr: string): string {
    const [y, m] = monthStr.split('-').map(Number);
    return `${MONTH_NAMES[(m ?? 1) - 1] ?? ''} ${y ?? ''}`;
}

// Sin interactividad (no hay formularios ni estado) — se queda como Server
// Component normal, no hace falta 'use client' aquí.
export function SavingsView({
    data,
    profile,
    totalSavedText,
}: {
    data: MonthSavings[];
    profile: Profile;
    totalSavedText: string;
}) {
    const fmt = (n: number) => formatCurrency(n, profile);
    const current = data[data.length - 1];
    const avgRate = data.length > 0 ? Math.round(data.reduce((s, m) => s + m.savingsRate, 0) / data.length) : 0;

    return (
        <div>
            <div className="mb-6">
                <h1 className="font-display text-2xl font-semibold">Ahorro</h1>
                <p className="text-sm text-text-soft">Qué proporción de lo que ganas te queda cada mes</p>
            </div>

            <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard title="Lo que tienes ahorrado" value={totalSavedText} tone="positive" maskable />
                <div className="rounded bg-surface border border-border p-5 shadow">
                    <div className="mb-1 text-[12px] font-semibold uppercase text-text-soft">Tasa de ahorro este mes</div>
                    <div className={`font-mono text-3xl font-bold ${current && current.savingsRate >= 0 ? 'text-positive' : 'text-negative'}`}>
                        {current ? current.savingsRate : 0}%
                    </div>
                    {current && (
                        <div className="mt-2 text-xs text-text-soft">
                            Ingresos {fmt(current.income)} · Gastos {fmt(current.expenses)} · Te quedaron {fmt(current.net)}
                        </div>
                    )}
                </div>
                <div className="rounded bg-surface border border-border p-5 shadow">
                    <div className="mb-1 text-[12px] font-semibold uppercase text-text-soft">Promedio últimos 6 meses</div>
                    <div className="font-mono text-3xl font-bold">{avgRate}%</div>
                    <div className="mt-2 text-xs text-text-soft">Sirve para ver la tendencia, no solo el mes actual</div>
                </div>
            </div>
        </div>
    );
}
