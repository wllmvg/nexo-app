// Utilidades PURAS sobre el selector de mes de Reportes.
const MONTH_NAMES = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

export function currentMonthStr(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function shiftMonth(monthStr: string, delta: number): string {
    const [y, m] = monthStr.split('-').map(Number);
    const d = new Date(y ?? 1970, (m ?? 1) - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(monthStr: string): string {
    const [y, m] = monthStr.split('-').map(Number);
    return `${MONTH_NAMES[(m ?? 1) - 1] ?? ''} ${y ?? ''}`;
}