import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getAccounts, getMonthTotals, getRecentTransactions, getBudgetsWithSpent } from '@/lib/data/dashboard';
import { formatCurrency } from '@/lib/format';
import { StatCard } from '@/components/dashboard/StatCard';
import Link from 'next/link';

export default async function DashboardPage() {
  const { profile } = await getCurrentUserAndProfile();
  if (!profile) return null; // el layout ya redirige si falta; esto es solo para TypeScript

  const [accounts, thisMonth, lastMonth, recentTx, budgets] = await Promise.all([
    getAccounts(profile.id),
    getMonthTotals(profile.id, 0),
    getMonthTotals(profile.id, -1),
    getRecentTransactions(profile.id, 4),
    getBudgetsWithSpent(profile.id),
  ]);

  const tienes = accounts.filter((a) => a.balance > 0).reduce((s, a) => s + a.balance, 0);
  const debes = accounts.filter((a) => a.balance < 0).reduce((s, a) => s + Math.abs(a.balance), 0);
  const neto = tienes - debes;
  const fmt = (n: number) => formatCurrency(n, profile);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold">Hola, {profile.name}</h1>
        <p className="text-sm text-text-soft">
          {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Bogota' })}
        </p>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link href="/cuentas" className="block transition-transform hover:-translate-y-0.5">
          <StatCard title="Tienes" value={fmt(tienes)} tone="positive" />
        </Link>
        <StatCard title="Debes" value={fmt(debes)} tone="negative" />
        <StatCard title="Balance neto" value={fmt(neto)} sub="Lo que realmente te queda" />
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          title="Este mes"
          value={fmt(thisMonth.inc - thisMonth.out)}
          sub={`Ingresos ${fmt(thisMonth.inc)} · Gastos ${fmt(-thisMonth.out)}`}
        />
        <StatCard
          title="Mes pasado"
          value={fmt(lastMonth.inc - lastMonth.out)}
          sub={`Ingresos ${fmt(lastMonth.inc)} · Gastos ${fmt(-lastMonth.out)}`}
        />
      </div>

      {/* Cuentas */}
      <div className="mb-4 rounded bg-surface border border-border p-5 shadow">
        <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">Tus cuentas</h3>
        {accounts.length === 0 ? (
          <p className="text-sm text-text-soft">Aún no has agregado cuentas.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {accounts.map((a) => (
              <div key={a.id} className="flex items-center gap-2.5 text-[13.5px]">
                <span
                  className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full text-sm"
                  style={{ background: `${a.color}22`, color: a.color }}
                >
                  {a.icon}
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

      {/* Presupuestos */}
      {budgets.length > 0 && (
        <div className="mb-4 rounded bg-surface border border-border p-5 shadow">
          <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">Presupuestos</h3>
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

      {/* Últimos movimientos */}
      <div className="rounded bg-surface border border-border shadow overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-[13px] font-semibold uppercase tracking-wide text-text-soft">Últimos movimientos</h3>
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
