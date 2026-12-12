// Separado por ";" y con BOM para que Excel en español lo abra bien. El texto
// que empieza como fórmula se neutraliza con un apóstrofo (CSV injection).
export function toCsv(rows: unknown[][]): string {
    const cell = (v: unknown) => {
        if (typeof v === 'number') return String(v).replace('.', ',');
        let s = String(v ?? '');
        if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
        return `"${s.replace(/"/g, '""')}"`;
    };
    return '\uFEFF' + rows.map((r) => r.map(cell).join(';')).join('\r\n');
}
