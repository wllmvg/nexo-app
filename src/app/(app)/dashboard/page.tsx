import { parsePrefs } from '@/lib/prefs';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getAccounts, getMonthTotals, getRecentTransactions, getBudgetsWithSpent, getWeekExpenses } from '@/lib/data/dashboard';
import { getEnvelopes } from '@/lib/data/envelopes';
import { getGoalsWithContributions } from '@/lib/data/goals';
import { getLoans } from '@/lib/data/loans';
import { formatCurrency } from '@/lib/format';
import { goalBalance, nearestGoal } from '@/lib/goals-utils';
import { StatCard } from '@/components/dashboard/StatCard';
import { Donut } from '@/components/dashboard/Donut';
import { WeekExpensesCard } from '@/components/dashboard/WeekExpensesCard';
import { DashboardGrid } from '@/components/dashboard/DashboardGrid';
import { TargetIcon, ReceiptIcon, FlagIcon, EmojiOrIcon, ACCOUNT_ICON_MAP } from '@/components/icons';

const CARD = 'rounded bg-surface border border-border p-5 shadow';
const H3 = 'mb-3 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-text-soft';

export default async function DashboardPage() {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile) return null; // el layout ya redirige si falta; esto es solo para TypeScript

  const [accounts, thisMonth, lastMonth, recentTx, budgets, envelopes, weekExpenses, goals, loans] = await Promise.all([
    getAccounts(profile.id),
    getMonthTotals(profile.id, 0, parsePrefs(profile.prefs).monthStartDay),
    getMonthTotals(profile.id, -1, parsePrefs(profile.prefs).monthStartDay),
    getRecentTransactions(profile.id, 4),
    getBudgetsWithSpent(profile.id, parsePrefs(profile.prefs).monthStartDay),
    getEnvelopes(profile.id),
    getWeekExpenses(profile.id),
    getGoalsWithContributions(profile.household_id),
    getLoans(profile.id),
  ]);

  // Las tarjetas de crédito viven en /tarjetas; los totales sí las cuentan.
  const wallets = accounts.filter((a) => a.type !== 'credito');
  const envelopesTotal = envelopes.reduce((s, e) => s + Number(e.balance), 0);
  const tienesRaw = accounts.filter((a) => a.balance > 0).reduce((s, a) => s + a.balance, 0);
  // "Tienes" es lo disponible de verdad - se le resta lo que ya está
  // apartado (ahorro o presupuestos), aunque ese dinero siga físicamente en
  // la cuenta. Nunca debería dar negativo si todo se apartó respetando el
  // disponible de cada cuenta, pero se protege con Math.max por si acaso.
  const tienes = Math.max(0, tienesRaw - envelopesTotal);
  const debes = accounts.filter((a) => a.balance < 0).reduce((s, a) => s + Math.abs(a.balance), 0);
  const totalSaved = envelopes.filter((e) => e.kind === 'ahorro').reduce((s, e) => s + Number(e.balance), 0);
  const teDeben = loans.filter((l) => l.status !== 'pagado').reduce((s, l) => s + Number(l.amount) - Number(l.paid_amount), 0);
  const fmt = (n: number) => formatCurrency(n, profile);
  const cur = { currency_symbol: profile.currency_symbol, currency_decimals: profile.currency_decimals };
  const money = (amount: number) => ({ amount, profile: cur });

  const goal = nearestGoal(goals);
  const goalTotal = goal ? goalBalance(goal.contributions) : 0;
  const goalPct = goal ? Math.min(100, Math.round((goalTotal / goal.target) * 100)) : 0;

  const link = (href: string, node: ReactNode) => (
    <Link href={href} className="block transition-transform hover:-translate-y-0.5">{node}</Link>
  );
  const month = (title: string, t: { inc: number; out: number }) => (
    <div className={CARD}>
      <h3 className={H3}>{title}</h3>
      <div className="flex items-center gap-4">
        <Donut income={t.inc} expenses={t.out} />
        <div className="text-[13px]">
          <div className="mb-1 flex items-center gap-1.5 font-mono"><span className="h-2 w-2 rounded-sm" style={{ background: 'var(--positive)' }} />Ingresos <b>{fmt(t.inc)}</b></div>
          <div className="flex items-center gap-1.5 font-mono"><span className="h-2 w-2 rounded-sm" style={{ background: 'var(--negative)' }} />Gastos <b>{fmt(-t.out)}</b></div>
        </div>
      </div>
    </div>
  );

  // Cada bloque del inicio. DashboardGrid decide orden, ancho y cuáles se ven.
  const widgets: Record<string, ReactNode> = {
    balance: <StatCard large title="Balance neto" value={fmt(tienes - debes)} money={money(tienes - debes)} tone={tienes - debes >= 0 ? 'positive' : 'negative'} sub="Lo que realmente te queda: lo que tienes menos lo que debes" />,
    tienes: link('/cuentas', <StatCard title="Tienes" value={fmt(tienes)} money={money(tienes)} tone="positive" />),
    debes: link('/deudas', <StatCard title="Debes" value={fmt(debes)} money={money(debes)} tone="negative" />),
    ahorrado: link('/ahorro', <StatCard title="Ahorrado" value={fmt(totalSaved)} money={money(totalSaved)} tone="positive" maskable />),
    tedeben: link('/prestamos', <StatCard title="Te deben" value={fmt(teDeben)} money={money(teDeben)} tone="positive" />),
    mes: month('Este mes', thisMonth),
    mespasado: month('Mes pasado', lastMonth),
    cuentas: (
      <div className={CARD}>
        <h3 className={H3}>Tus cuentas</h3>
        {wallets.length === 0 ? (
          <p className="text-sm text-text-soft">Aún no has agregado cuentas.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {wallets.map((a) => (
              <div key={a.id} className="flex items-center gap-2.5 text-sm">
                <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full" style={{ background: `${a.color}22`, color: a.color }}>
                  <EmojiOrIcon value={a.icon} map={ACCOUNT_ICON_MAP} className="h-4 w-4" />
                </span>
                <span className="flex-1 truncate font-semibold">{a.name}</span>
                <span className={`font-mono text-[13px] font-bold ${a.balance < 0 ? 'text-negative' : 'text-positive'}`}>{fmt(a.balance)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    ),
    meta: (
      <div className={CARD}>
        <h3 className={H3}><FlagIcon className="h-4 w-4" /> Meta en pareja más cercana</h3>
        {!goal ? (
          <p className="text-sm text-text-soft">Aún no tienen metas de ahorro en pareja.</p>
        ) : (
          <Link href="/metas" className="block">
            <div className="mb-1.5 text-sm font-semibold">{goal.name}</div>
            <div className="mb-2 h-2.5 overflow-hidden rounded-full bg-surface-alt">
              <div className="h-full rounded-full bg-primary" style={{ width: `${goalPct}%` }} />
            </div>
            <div className="flex justify-between font-mono text-xs text-text-soft">
              <span><b className="text-text">{fmt(goalTotal)}</b> de {fmt(goal.target)}</span>
              <span>{goalPct}%</span>
            </div>
          </Link>
        )}
      </div>
    ),
    semana: <WeekExpensesCard data={weekExpenses} profile={profile} />,
    movimientos: (
      <div className="overflow-hidden rounded border border-border bg-surface shadow">
        <div className="border-b border-border px-5 py-4">
          <h3 className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-text-soft">
            <ReceiptIcon className="h-4 w-4" /> Últimos movimientos
          </h3>
        </div>
        {recentTx.length === 0 ? (
          <p className="p-5 text-center text-sm text-text-soft">Aún no hay movimientos registrados.</p>
        ) : (
          recentTx.map((t) => (
            <div key={t.id} className="flex items-center gap-3.5 border-b border-border px-5 py-3 last:border-b-0">
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-semibold">{t.subcategory || t.category}</div>
                <div className="text-xs text-text-soft">{t.date.split('-').reverse().join('/')}</div>
              </div>
              <div className={`font-mono text-[15px] font-bold ${t.amount < 0 ? 'text-negative' : 'text-positive'}`}>{fmt(t.amount)}</div>
            </div>
          ))
        )}
      </div>
    ),
  };
  // Sin presupuestos el bloque no existe (antes tampoco se dibujaba).
  if (budgets.length > 0) {
    widgets.presupuestos = (
      <div className={CARD}>
        <h3 className={H3}><TargetIcon className="h-4 w-4" /> Presupuestos</h3>
        <div className="flex flex-col gap-3">
          {budgets.slice(0, 3).map((b) => {
            const pct = Math.min(100, Math.round((b.spent / b.limit) * 100));
            const barColor = pct >= 100 ? 'bg-negative' : pct >= 80 ? 'bg-warning' : 'bg-positive';
            return (
              <div key={b.id}>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{b.name}</span>
                  <span className="text-text-soft">{fmt(b.spent)} / {fmt(b.limit)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-alt">
                  <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const titles: Record<string, string> = {
    balance: 'Balance neto', tienes: 'Tienes', debes: 'Debes', ahorrado: 'Ahorrado', tedeben: 'Te deben',
    mes: 'Este mes', mespasado: 'Mes pasado', cuentas: 'Tus cuentas', meta: 'Meta en pareja',
    presupuestos: 'Presupuestos', semana: 'Últimos 7 días', movimientos: 'Últimos movimientos',
  };
  const defaults = [
    { id: 'balance', w: 6 }, { id: 'tienes', w: 3 }, { id: 'debes', w: 3 },
    { id: 'ahorrado', w: 3 }, { id: 'tedeben', w: 3 }, { id: 'mes', w: 6 },
    { id: 'mespasado', w: 6 }, { id: 'cuentas', w: 6 },
    { id: 'meta', w: 6 }, { id: 'presupuestos', w: 6 }, { id: 'semana', w: 6 }, { id: 'movimientos', w: 6 },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold">Hola, {profile.name}</h1>
        <p className="text-sm text-text-soft">
          {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>
      <DashboardGrid widgets={widgets} titles={titles} defaults={defaults} />
    </div>
  );
}
