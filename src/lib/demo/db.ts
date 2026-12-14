// Base en memoria con la forma de las consultas de Supabase que usa la app. Nunca sale a la red.
import type { Db, Row } from './seed';

export type Filter = [op: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'contains', column: string, value: any];
export type Write = { t: string; a: 'i' | 'u' | 'd'; v?: any; f?: Filter[] };

// Valores por defecto de schema.sql, para lo que la app no manda al insertar.
const DEFAULTS: Record<string, Row> = {
  accounts: { icon: '🏦', initial_balance: 0, balance: 0, color: '#8b9ef0' },
  transactions: { subcategory: '', time: '00:00', description: '', tags: [], attachments: [], envelope_id: null },
  budgets: { period: 'mensual', subcategory: null },
  debts: { description: '', creditor: '', status: 'pendiente' },
  debt_installments: { paid: false, paid_date: null },
  loans: { description: '', status: 'pendiente', paid_amount: 0, paid_date: null },
  payment_reminders: { reminder_days_before: 7, paid_periods: [], paid: false, household_id: null },
  envelopes: { balance: 0, budget_id: null },
};

// Columnas con default current_date.
const HOY: Record<string, string> = { loans: 'date_lent', debts: 'created_date', goal_contributions: 'date' };

// on delete cascade / set null de la base.
const CASCADE: Record<string, [table: string, column: string, setNull?: boolean][]> = {
  accounts: [['transactions', 'account_id'], ['payment_reminders', 'account_id'], ['envelopes', 'account_id']],
  budgets: [['envelopes', 'budget_id']],
  debts: [['debt_installments', 'debt_id']],
  goals: [['goal_contributions', 'goal_id']],
  envelopes: [['transactions', 'envelope_id', true]],
};

export function matches(row: Row, filters: Filter[] = []) {
  return filters.every(([op, column, value]) => {
    const v = row[column] ?? null;
    if (op === 'contains') return (value as any[]).every((x) => (v ?? []).includes(x));
    if (op === 'in') return (value as any[]).map(String).includes(String(v));
    if (op === 'eq') return String(v) === String(value);
    if (op === 'neq') return String(v) !== String(value);
    if (v === null) return false;
    const [a, b] = typeof v === 'number' ? [v, Number(value)] : [String(v), String(value)];
    return op === 'gt' ? a > b : op === 'gte' ? a >= b : op === 'lt' ? a < b : a <= b;
  });
}

// Lo que en la base hacen los triggers: el saldo de la cuenta y del apartado siguen a los movimientos.
function saldo(db: Db, tx: Row, signo: 1 | -1) {
  for (const [table, ref] of [['accounts', tx.account_id], ['envelopes', tx.envelope_id]] as const) {
    const fila = db[table]?.find((r) => r.id === ref);
    if (fila) fila.balance = Number(fila.balance) + signo * Number(tx.amount);
  }
}

export function apply(db: Db, w: Write): Row[] {
  if (!Object.prototype.hasOwnProperty.call(db, w.t)) return [];
  const rows = db[w.t]!;
  if (w.a === 'i') {
    const nuevas = (w.v as Row[]).map((r) => ({ ...DEFAULTS[w.t], ...(HOY[w.t] && { [HOY[w.t]!]: new Date().toISOString().slice(0, 10) }), ...r }));
    rows.push(...nuevas);
    if (w.t === 'transactions') nuevas.forEach((r) => saldo(db, r, 1));
    return nuevas;
  }
  const tocadas = rows.filter((r) => matches(r, w.f));
  if (w.a === 'u') {
    for (const r of tocadas) {
      if (w.t === 'transactions') saldo(db, r, -1);
      Object.assign(r, w.v);
      if (w.t === 'transactions') saldo(db, r, 1);
    }
    return tocadas;
  }
  db[w.t] = rows.filter((r) => !tocadas.includes(r));
  for (const r of tocadas) {
    if (w.t === 'transactions') saldo(db, r, -1);
    for (const [t, c, setNull] of CASCADE[w.t] ?? []) {
      if (setNull) db[t]!.filter((x) => x[c] === r.id).forEach((x) => { x[c] = null; });
      else apply(db, { t, a: 'd', f: [['eq', c, r.id]] });
    }
  }
  return tocadas;
}

type Result = { data: any; error: { message: string; code?: string } | null };

class Query implements PromiseLike<Result> {
  private filters: Filter[] = [];
  private orders: [string, boolean][] = [];
  private write?: { a: Write['a']; v?: any };
  private slice?: [number, number];
  private one?: 'single' | 'maybe';

  private table: string;
  private load: () => Db;
  private save: (w: Write) => string | null;

  constructor(table: string, load: () => Db, save: (w: Write) => string | null) {
    this.table = table;
    this.load = load;
    this.save = save;
  }

  select() { return this; }
  insert(v: Row | Row[]) { this.write = { a: 'i', v: Array.isArray(v) ? v : [v] }; return this; }
  update(v: Row) { this.write = { a: 'u', v }; return this; }
  delete() { this.write = { a: 'd' }; return this; }
  eq(c: string, v: any) { this.filters.push(['eq', c, v]); return this; }
  neq(c: string, v: any) { this.filters.push(['neq', c, v]); return this; }
  gt(c: string, v: any) { this.filters.push(['gt', c, v]); return this; }
  gte(c: string, v: any) { this.filters.push(['gte', c, v]); return this; }
  lt(c: string, v: any) { this.filters.push(['lt', c, v]); return this; }
  lte(c: string, v: any) { this.filters.push(['lte', c, v]); return this; }
  in(c: string, v: any[]) { this.filters.push(['in', c, v]); return this; }
  contains(c: string, v: any[]) { this.filters.push(['contains', c, v]); return this; }
  order(c: string, o?: { ascending?: boolean }) { this.orders.push([c, o?.ascending !== false]); return this; }
  limit(n: number) { this.slice = [0, n]; return this; }
  range(a: number, b: number) { this.slice = [a, b + 1]; return this; }
  single() { this.one = 'single'; return this; }
  maybeSingle() { this.one = 'maybe'; return this; }

  private run(): Result {
    const db = this.load();
    let rows: Row[];
    if (this.write) {
      const w: Write = { t: this.table, a: this.write.a, v: this.write.v, f: this.filters };
      if (w.a === 'i') {
        w.f = undefined;
        w.v = (w.v as Row[]).map((r) => ({ id: crypto.randomUUID(), created_at: new Date().toISOString(), ...r }));
      }
      rows = apply(db, w);
      const error = rows.length ? this.save(w) : null;
      if (error) return { data: null, error: { message: error } };
    } else {
      rows = (db[this.table] ?? []).filter((r) => matches(r, this.filters));
      rows.sort((a, b) => {
        for (const [c, asc] of this.orders) {
          const d = String(a[c]).localeCompare(String(b[c]), undefined, { numeric: true });
          if (d) return asc ? d : -d;
        }
        return 0;
      });
      if (this.slice) rows = rows.slice(...this.slice);
    }
    if (!this.one) return { data: rows, error: null };
    if (rows.length === 1) return { data: rows[0], error: null };
    return { data: null, error: this.one === 'maybe' && !rows.length ? null : { message: 'Sin resultados', code: 'PGRST116' } };
  }

  then<A = Result, B = never>(ok?: ((r: Result) => A | PromiseLike<A>) | null, ko?: ((e: any) => B | PromiseLike<B>) | null) {
    return new Promise<Result>((resolve) => resolve(this.run())).then(ok, ko);
  }
}

export function demoDb(load: () => Db, save: (w: Write) => string | null) {
  const no = async () => ({ data: { user: null, session: null }, error: { message: 'En la demo no se puede.' } });
  const user = async () => {
    const perfil = load().profiles![0]!;
    return { data: { user: { id: perfil.id as string, email: 'felipe@ejemplo.com' } }, error: null };
  };
  return {
    from: (table: string) => new Query(table, load, save),
    rpc: async () => ({ data: null, error: { message: 'En la demo no se puede.' } }),
    auth: { getUser: user, signOut: async () => ({ error: null }), signInWithPassword: no, updateUser: no, resetPasswordForEmail: no },
  };
}
