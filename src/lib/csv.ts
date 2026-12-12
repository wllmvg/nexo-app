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

// Lee un CSV con ";", "," o tabulador (el que más aparezca en la primera línea).
export function parseCsv(text: string): string[][] {
    const clean = text.replace(/^\uFEFF/, '');
    const first = clean.split(/\r?\n/, 1)[0] ?? '';
    const sep = [';', ',', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0]!;
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < clean.length; i++) {
        const c = clean[i]!;
        if (quoted) {
            if (c !== '"') cell += c;
            else if (clean[i + 1] === '"') { cell += '"'; i++; }
            else quoted = false;
        } else if (c === '"') quoted = true;
        else if (c === sep) { row.push(cell); cell = ''; }
        else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
        else if (c !== '\r') cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((v) => v.trim()));
}

// dd/mm/aaaa (como en Colombia) o aaaa-mm-dd. null si no es una fecha real.
export function parseDate(value: string): string | null {
    const v = value.trim().split(/[ T]/)[0] ?? '';
    const ymd = v.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    const dmy = v.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    const [y, m, d] = ymd ? [+ymd[1]!, +ymd[2]!, +ymd[3]!] : dmy ? [+dmy[3]!, +dmy[2]!, +dmy[1]!] : [0, 0, 0];
    const date = new Date(Date.UTC(y!, m! - 1, d));
    if (!y || date.getUTCMonth() !== m! - 1 || date.getUTCDate() !== d) return null;
    return date.toISOString().slice(0, 10);
}

// Acepta "1.234.567,89", "1,234,567.89", "-50000" y "$ 20.000".
export function parseAmount(value: string): number | null {
    let v = value.replace(/[^\d.,()-]/g, '');
    const negative = v.startsWith('-') || v.endsWith('-') || v.startsWith('(');
    v = v.replace(/[()-]/g, '');
    if (!/\d/.test(v)) return null;
    // El último separador es decimal solo si le siguen 1 o 2 cifras.
    const decimals = v.match(/[.,](\d{1,2})$/);
    const whole = (decimals ? v.slice(0, decimals.index) : v).replace(/[.,]/g, '');
    const n = Number(`${whole}.${decimals?.[1] ?? 0}`);
    return Number.isFinite(n) ? (negative ? -n : n) : null;
}
