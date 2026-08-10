import Link from 'next/link';
import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getAccounts, getMonthTotals, getRecentTransactions, getBudgetsWithSpent, getWeekExpenses } from '@/lib/data/dashboard';
import { getEnvelopes } from '@/lib/data/envelopes';
import { getGoalsWithContributions } from '@/lib/data/goals';
import { formatCurrency } from '@/lib/format';
import { accountsBreakdownText } from '@/lib/accounts-utils';
import { goalBalance, nearestGoal } from '@/lib/goals-utils';
import { StatCard } from '@/components/dashboard/StatCard';
import { Donut } from '@/components/dashboard/Donut';
import { TargetIcon, ReceiptIcon, FlagIcon, EmojiOrIcon, ACCOUNT_ICON_MAP } from '@/components/icons';

export default async function DashboardPage() {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile) return null; // el layout ya redirige si falta; esto es solo para TypeScript

  const [accounts, thisMonth, lastMonth, recentTx, budgets, envelopes, weekExpenses, goals] = await Promise.all([
    getAccounts(profile.id),
    getMonthTotals(profile.id, 0),
    getMonthTotals(profile.id, -1),
    getRecentTransactions(profile.id, 4),
    getBudgetsWithSpent(profile.id),
    getEnvelopes(profile.id),
    getWeekExpenses(profile.id),
    getGoalsWithContributions(profile.household_id),
  ]);

  const envelopesTotal = envelopes.reduce((s, e) => s + Number(e.balance), 0);
  const tienesRaw = accounts.filter((a) => a.balance > 0).reduce((s, a) => s + a.balance, 0);
  // "Tienes" es lo disponible de verdad — se le resta lo que ya está
  // apartado (ahorro o presupuestos), aunque ese dinero siga físicamente en
  // la cuenta. Nunca debería dar negativo si todo se apartó respetando el
  // disponible de cada cuenta, pero se protege con Math.max por si acaso.
  const tienes = Math.max(0, tienesRaw - envelopesTotal);
  const debes = accounts.filter((a) => a.balance < 0).reduce((s, a) => s + Math.abs(a.balance), 0);
  const totalSaved = envelopes.filter((e) => e.kind === 'ahorro').reduce((s, e) => s + Number(e.balance), 0);
  const fmt = (n: number) => formatCurrency(n, profile);
  const tienesBreakdown = accountsBreakdownText(accounts, envelopes, fmt);

  const goal = nearestGoal(goals);
  const goalTotal = goal ? goalBalance(goal.contributions) : 0;
  const goalPct = goal ? Math.min(100, Math.round((goalTotal / goal.target) * 100)) : 0;
  const weekMax = Math.max(1, ...weekExpenses.map((d) => d.amount));

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold">Hola, {profile.name}</h1>
        <p className="text-sm text-text-soft">
          {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link href="/cuentas" className="block transition-transform hover:-translate-y-0.5">
          <StatCard title="Tienes" value={fmt(tienes)} tone="positive" sub={tienesBreakdown ?? undefined} />
        </Link>
        <Link href="/deudas" className="block transition-transform hover:-translate-y-0.5">
          <StatCard title="Debes" value={fmt(debes)} tone="negative" />
        </Link>
        <Link href="/ahorro" className="block transition-transform hover:-translate-y-0.5">
          <StatCard title="Lo que tienes ahorrado" value={fmt(totalSaved)} tone="positive" maskable />
        </Link>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Balance neto" value={fmt(tienes - debes)} tone={tienes - debes >= 0 ? 'positive' : 'negative'} sub="Lo que realmente te queda" />
        <div className="rounded bg-surface border border-border p-5 shadow">
          <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">Este mes</h3>
          <div className="flex items-center gap-4">
            <Donut income={thisMonth.inc} expenses={thisMonth.out} />
            <div className="text-[13px]">
              <div className="mb-1 flex items-center gap-1.5 font-mono"><span className="h-2 w-2 rounded-sm" style={{ background: 'var(--positive)' }} />Ingresos <b>{fmt(thisMonth.inc)}</b></div>
              <div className="flex items-center gap-1.5 font-mono"><span className="h-2 w-2 rounded-sm" style={{ background: 'var(--negative)' }} />Gastos <b>{fmt(-thisMonth.out)}</b></div>
            </div>
          </div>
        </div>
        <div className="rounded bg-surface border border-border p-5 shadow">
          <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">Mes pasado</h3>
          <div className="flex items-center gap-4">
            <Donut income={lastMonth.inc} expenses={lastMonth.out} />
            <div className="text-[13px]">
              <div className="mb-1 flex items-center gap-1.5 font-mono"><span className="h-2 w-2 rounded-sm" style={{ background: 'var(--positive)' }} />Ingresos <b>{fmt(lastMonth.inc)}</b></div>
              <div className="flex items-center gap-1.5 font-mono"><span className="h-2 w-2 rounded-sm" style={{ background: 'var(--negative)' }} />Gastos <b>{fmt(-lastMonth.out)}</b></div>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Cuentas */}
        <div className="rounded bg-surface border border-border p-5 shadow">
          <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">Tus cuentas</h3>
          {accounts.length === 0 ? (
            <p className="text-sm text-text-soft">Aún no has agregado cuentas.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {accounts.map((a) => (
                <div key={a.id} className="flex items-center gap-2.5 text-[13.5px]">
                  <span
                    className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full"
                    style={{ background: `${a.color}22`, color: a.color }}
                  >
                    <EmojiOrIcon value={a.icon} map={ACCOUNT_ICON_MAP} className="h-4 w-4" />
                  </span>
                  <span className="flex-1 truncate font-semibold">{a.name}</span>
                  <span className={`font-mono text-[13px] font-bold ${a.balance < 0 ? 'text-negative' : 'text-positive'}`}>
                    {fmt(a.balance)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Meta en pareja más cercana */}
        <div className="rounded bg-surface border border-border p-5 shadow">
          <h3 className="mb-3 flex items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">
            <FlagIcon className="h-4 w-4" /> Meta en pareja más cercana
          </h3>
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
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Presupuestos */}
        {budgets.length > 0 && (
          <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-3 flex items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">
              <TargetIcon className="h-4 w-4" /> Presupuestos
            </h3>
            <div className="flex flex-col gap-3">
              {budgets.slice(0, 3).map((b) => {
                const pct = Math.min(100, Math.round((b.spent / b.limit) * 100));
                const barColor = pct >= 100 ? 'bg-negative' : pct >= 80 ? 'bg-[#e0b04b]' : 'bg-positive';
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
        )}

        {/* Últimos 7 días */}
        <div className="rounded bg-surface border border-border p-5 shadow">
          <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">Últimos 7 días</h3>
          <div className="mb-1 font-mono text-lg font-bold text-negative">
            {fmt(-weekExpenses.reduce((s, d) => s + d.amount, 0))}
          </div>
          <div className="flex h-11 items-end gap-1.5">
            {weekExpenses.map((d) => (
              <div
                key={d.date}
                className="flex-1 rounded-t-sm bg-negative opacity-55"
                style={{ height: `${Math.max(4, (d.amount / weekMax) * 100)}%` }}
                title={`${d.label} · ${fmt(-d.amount)}`}
              />
            ))}
          </div>
          <div className="mt-1 flex gap-1.5">
            {weekExpenses.map((d) => (
              <span key={d.date} className="flex-1 text-center text-[10px] text-text-soft">{d.label}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Últimos movimientos */}
      <div className="rounded bg-surface border border-border shadow overflow-hidden">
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
              <div className="flex-1 min-w-0">
                <div className="text-[14.5px] font-semibold">{t.subcategory || t.category}</div>
                <div className="text-xs text-text-soft">{t.date.split('-').reverse().join('/')}</div>
              </div>
              <div className={`font-mono text-[14.5px] font-bold ${t.amount < 0 ? 'text-negative' : 'text-positive'}`}>
                {fmt(t.amount)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}