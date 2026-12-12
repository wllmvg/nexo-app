// Cuotas de tarjeta: capital fijo (compra / cuotas) + interés mensual sobre el saldo pendiente.
// El número de cuotas va como etiqueta `cuotas:N` en la transacción (no hay columna).

export const installmentsOf = (tags: string[]) => {
    const n = Number(tags.find((t) => t.startsWith('cuotas:'))?.slice(7));
    return Number.isInteger(n) && n > 1 ? n : 1;
};

/** Valor de la cuota k (1..n). A una sola cuota no se cobra interés. */
export function installment(amount: number, n: number, k: number, monthlyRatePct: number) {
    const capital = amount / n;
    const interest = n > 1 ? (amount - capital * (k - 1)) * (monthlyRatePct / 100) : 0;
    return { capital, interest, total: capital + interest };
}

// Meses como número continuo (año * 12 + mes) para sumarlos sin líos de diciembre.
const dayOf = (month: number, day: number) => {
    const y = Math.floor(month / 12);
    const m = month % 12;
    return new Date(y, m, Math.min(day, new Date(y, m + 1, 0).getDate()));
};
const monthOf = (d: Date) => d.getFullYear() * 12 + d.getMonth();

/** Mes del corte en el que entra una compra. */
export function statementMonth(purchase: Date, cutDay: number) {
    const m = monthOf(purchase);
    return purchase <= dayOf(m, cutDay) ? m : m + 1;
}

/** Fecha límite de pago del corte de ese mes. */
export const payDate = (statement: number, cutDay: number, payDay: number) =>
    dayOf(payDay > cutDay ? statement : statement + 1, payDay);

/** El corte que toca pagar ahora: el primero cuya fecha de pago no ha pasado. */
export function currentStatement(today: Date, cutDay: number, payDay: number) {
    let m = monthOf(today) - 2;
    while (payDate(m, cutDay, payDay) < today) m++;
    return m;
}
