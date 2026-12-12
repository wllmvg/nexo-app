// "Mi mes empieza el día N": el período "2026-12" va del día N de diciembre al
// día anterior de enero. Con N=1 es el mes calendario.
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function startOf(year: number, monthIndex: number, startDay: number): Date {
    const last = new Date(year, monthIndex + 1, 0).getDate();
    return new Date(year, monthIndex, Math.min(startDay, last));
}

// end es exclusivo (se filtra con <).
export function periodRange(month: string, startDay: number): { start: string; end: string } {
    const [y, m] = month.split('-').map(Number);
    return { start: iso(startOf(y!, m! - 1, startDay)), end: iso(startOf(y!, m!, startDay)) };
}

export function periodOf(date: string, startDay: number): string {
    const [y, m, d] = date.split('-').map(Number);
    const start = startOf(y!, m! - 1, startDay).getDate();
    return iso(new Date(y!, m! - 1 - (d! < start ? 1 : 0), 1)).slice(0, 7);
}

export function currentPeriod(startDay: number): string {
    return periodOf(iso(new Date()), startDay);
}

export function addMonths(month: string, delta: number): string {
    const [y, m] = month.split('-').map(Number);
    return iso(new Date(y!, m! - 1 + delta, 1)).slice(0, 7);
}
