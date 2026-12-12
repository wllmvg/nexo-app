import { createClient } from '@/lib/supabase/server';
import type { Transaction } from '@/lib/database.types';
import { getAccounts } from '@/lib/data/accounts';
import { getBudgetsWithSpent } from '@/lib/data/budgets';
import { TRANSFER_CATEGORY } from '@/lib/categories';

// Primer y último día del mes (offset=0 → mes actual), como límites reales
// de fecha - más confiable que comparar strings "YYYY-MM-DD" a mano.
// Nota: usa la hora del SERVIDOR (Vercel corre en UTC). El prototipo original
// tuvo un bug real por esta mezcla de zonas horarias - para "hoy" visible al
// usuario (vencimientos) conviene calcularlo en el cliente o pasar la zona
// horaria del usuario explícitamente, no asumir la del server.
function monthRange(offset = 0) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1);
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

// getAccounts y getBudgetsWithSpent viven en sus propios archivos - se
// reexportan aquí solo para no romper nada que ya las importara desde
// dashboard.ts.
export { getAccounts, getBudgetsWithSpent };

export async function getMonthTotals(profileId: string, offset = 0) {
  const supabase = createClient();
  const { start, end } = monthRange(offset);
  const { data } = await supabase
    .from('transactions')
    .select('type, amount')
    .eq('profile_id', profileId)
    .neq('category', TRANSFER_CATEGORY)
    .gte('date', start)
    .lt('date', end);

  const inc = (data ?? []).filter((t) => t.type === 'ingreso').reduce((s, t) => s + Number(t.amount), 0);
  const out = (data ?? []).filter((t) => t.type === 'gasto').reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
  return { inc, out };
}

export async function getRecentTransactions(profileId: string, limit = 4): Promise<Transaction[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('transactions')
    .select('*')
    .eq('profile_id', profileId)
    .order('date', { ascending: false })
    .order('time', { ascending: false })
    .limit(limit);
  return data ?? [];
}

export type DayExpense = {
  date: string;
  label: string;
  fullLabel: string;
  amount: number;
  top: { label: string; amount: number }[];
  moreCount: number;
};

const DOW_SHORT = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const DOW_FULL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTH_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// Gasto total por día de los últimos 7 días (hoy incluido), del más viejo al
// más nuevo, con el top 3 de esa fecha - para la barra "Últimos 7 días" del
// dashboard y el tooltip que aparece al pasar el mouse sobre cada barra.
export async function getWeekExpenses(profileId: string): Promise<DayExpense[]> {
  const supabase = createClient();
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
  const startStr = start.toISOString().slice(0, 10);

  const { data } = await supabase
    .from('transactions')
    .select('amount, date, time, category, subcategory')
    .eq('profile_id', profileId)
    .eq('type', 'gasto')
    .neq('category', TRANSFER_CATEGORY)
    .gte('date', startStr);

  const txs = data ?? [];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayTxs = txs
      .filter((t) => t.date === dateStr)
      .sort((a, b) => (b.time ?? '').localeCompare(a.time ?? ''));
    const amount = dayTxs.reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
    return {
      date: dateStr,
      label: DOW_SHORT[d.getDay()] ?? '',
      fullLabel: `${DOW_FULL[d.getDay()] ?? ''} ${d.getDate()} ${MONTH_SHORT[d.getMonth()] ?? ''}`,
      amount,
      top: dayTxs.slice(0, 3).map((t) => ({ label: t.subcategory || t.category, amount: Math.abs(Number(t.amount)) })),
      moreCount: Math.max(0, dayTxs.length - 3),
    };
  });
}