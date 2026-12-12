// Utilidades PURAS sobre deudas/cuotas - separadas de lib/data/debts.ts
// (server-only) por la misma razón que transactions-utils.ts: para que un
// Client Component las pueda importar sin arrastrar next/headers al bundle.
import type { DebtInstallment } from '@/lib/database.types';

export function paidInstallments(installments: DebtInstallment[]): DebtInstallment[] {
    return installments.filter((i) => i.paid);
}