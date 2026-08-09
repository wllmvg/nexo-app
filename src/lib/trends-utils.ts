// Utilidad PURA — el hover del gráfico de Tendencias necesita esto en el
// cliente sin volver a pedirle nada al servidor, así que recibe la lista
// completa de transacciones del rango y filtra/ordena en memoria.
import type { Transaction, TxType } from '@/lib/database.types';

export function topTransactionsForMonth(
    transactions: Transaction[],
    month: string,
    type: TxType,
    limit = 3
): Transaction[] {
    return transactions
        .filter((t) => t.type === type && t.date.slice(0, 7) === month)
        .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
        .slice(0, limit);
}

export function countForMonth(transactions: Transaction[], month: string, type: TxType): number {
    return transactions.filter((t) => t.type === type && t.date.slice(0, 7) === month).length;
}