// Utilidad PURA — arma el texto "$X en Nequi, $Y en Efectivo" que acompaña a
// "Tienes". Usa el DISPONIBLE por cuenta (saldo menos lo apartado de esa
// cuenta específica, no el saldo crudo), para que la suma de lo que se
// muestra aquí siempre coincida exactamente con el número grande de "Tienes".
import type { Account, Envelope } from '@/lib/database.types';

export function accountsBreakdownText(
    accounts: Account[],
    envelopes: Envelope[],
    fmt: (n: number) => string
): string | null {
    const earmarkedByAccount = new Map<string, number>();
    for (const e of envelopes) {
        earmarkedByAccount.set(e.account_id, (earmarkedByAccount.get(e.account_id) ?? 0) + Number(e.balance));
    }

    const parts = accounts
        .map((a) => ({ name: a.name, available: a.balance - (earmarkedByAccount.get(a.id) ?? 0) }))
        .filter((p) => p.available > 0)
        .map((p) => `${fmt(p.available)} en ${p.name}`);

    if (parts.length === 0) return null;
    if (parts.length === 1) return parts[0] ?? null;

    const last = parts[parts.length - 1] ?? '';
    const rest = parts.slice(0, -1);
    return `${rest.join(', ')} y ${last}`;
}