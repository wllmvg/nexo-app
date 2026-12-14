// Utilidades PURAS (sin tocar Supabase ni next/headers) sobre transacciones -
// separadas a propósito de lib/data/transactions.ts, que sí es server-only.
// Si un Client Component necesita filtrar/agrupar transacciones, importa de
// AQUÍ, nunca del archivo de datos - si no, Next intenta meter código de
// servidor (next/headers) en el bundle del navegador y el build revienta.
import type { Transaction } from '@/lib/database.types';

// Etiquetas que enlazan un movimiento con su préstamo, cuota o pago recurrente: no se le muestran a nadie.
export const isInternalTag = (tag: string) => /^(loan|loan-out|debt-installment|reminder):/.test(tag);

export function matchesSearch(t: Transaction, term: string): boolean {
    const haystack = [t.category, t.subcategory, t.description, ...(t.tags ?? [])].join(' ').toLowerCase();
    return haystack.includes(term.toLowerCase());
}

export type TransactionGroup = { date: string; items: Transaction[] };

// Agrupa una lista YA ordenada por fecha desc en bloques por día.
export function groupByDay(transactions: Transaction[]): TransactionGroup[] {
    const groups: TransactionGroup[] = [];
    for (const t of transactions) {
        const last = groups[groups.length - 1];
        if (last && last.date === t.date) last.items.push(t);
        else groups.push({ date: t.date, items: [t] });
    }
    return groups;
}