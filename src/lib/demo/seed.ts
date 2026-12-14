// Datos inventados de la demo. Las fechas son relativas a hoy para que siempre se vea viva.
export type Row = Record<string, any>;
export type Db = Record<string, Row[]>;

const id = (grupo: number, n: number) => `0000000${grupo}-0000-4000-8000-${String(n).padStart(12, '0')}`;
export const DEMO_USER_ID = id(1, 1);
const PARTNER = id(1, 2);
const HOME = id(2, 1);

export function seed(now = new Date()): Db {
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = (meses: number, d: number) => iso(new Date(now.getFullYear(), now.getMonth() + meses, d));
  const ago = (n: number) => iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
  const stamp = '2026-01-01T00:00:00Z';
  const perfil = { household_id: HOME, app_name: 'Nexo', theme: 'claridad', custom_primary: null, currency_symbol: '$', currency_decimals: 0, google_refresh_token: null, google_calendar_id: null, alexa_token_hash: null, created_at: stamp, prefs: {} };

  const acc = (n: number, name: string, icon: string, type: string, balance: number, color: string, extra: Row = {}) =>
    ({ id: id(3, n), profile_id: DEMO_USER_ID, name, icon, type, balance, initial_balance: balance, color, credit_limit: null, cut_day: null, pay_day: null, monthly_rate: null, created_at: stamp, ...extra });

  const transactions: Row[] = [];
  const tx = (date: string, type: string, category: string, subcategory: string, amount: number, cuenta = 1) =>
    transactions.push({ id: id(4, transactions.length + 1), profile_id: DEMO_USER_ID, account_id: id(3, cuenta), type, category, subcategory, amount: type === 'gasto' ? -amount : amount, date, time: '12:00', description: '', tags: [], attachments: [], envelope_id: null, created_at: stamp });
  [0.82, 1.1, 0.9, 1.18, 1.05, 1].forEach((k, i) => {
    const m = i - 5;
    const r = (v: number) => Math.round((v * k) / 1000) * 1000;
    // Del mes actual solo lo que ya pasó.
    const t = (d: number, ...resto: [string, string, string, number, number?]) => { if (m < 0 || d <= now.getDate()) tx(day(m, d), ...resto); };
    t(1, 'ingreso', 'Sueldo', 'Sueldo', 3200000);
    t(2, 'gasto', 'Vivienda', 'Arriendo', 900000);
    t(3, 'gasto', 'Comida', 'Supermercado', r(310000));
    t(4, 'gasto', 'Transporte', 'Transporte público', r(95000), 2);
    t(5, 'gasto', 'Suscripciones', 'Software', 45000, 4);
    t(6, 'gasto', 'Entretenimiento', 'Salidas', r(160000), 2);
    t(8, 'gasto', 'Salud', 'Medicamentos', r(60000));
    t(9, 'gasto', 'Comida', 'Restaurantes', r(120000), 4);
  });
  tx(ago(1), 'gasto', 'Comida', 'Café', 12000, 3);
  tx(ago(2), 'gasto', 'Transporte', 'Taxi / App', 23000, 2);
  tx(ago(4), 'ingreso', 'Freelance', 'Proyecto', 450000);

  const budget = (n: number, name: string, category: string, limit: number) =>
    ({ id: id(5, n), profile_id: DEMO_USER_ID, name, category, subcategory: null, limit, period: 'mensual', created_at: stamp });
  const envelope = (n: number, name: string, kind: string, balance: number, cuenta: number, budget_id: string | null = null) =>
    ({ id: id(6, n), profile_id: DEMO_USER_ID, account_id: id(3, cuenta), name, kind, balance, budget_id, created_at: stamp });

  // El préstamo de Camilo salió del Banco.
  transactions.push({ id: id(4, 900), profile_id: DEMO_USER_ID, account_id: id(3, 1), type: 'gasto', category: 'Transferencia', subcategory: '', amount: -200000, date: ago(25), time: '12:00', description: 'Préstamo a Camilo', tags: ['transferencia', `loan-out:${id(1, 3)}`], attachments: [], envelope_id: null, created_at: stamp });

  return {
    profiles: [{ ...perfil, id: DEMO_USER_ID, name: 'Felipe', mark: '⭐' }, { ...perfil, id: PARTNER, name: 'Sofia', mark: '🌙' }],
    households: [{ id: HOME, invite_code: 'DEMO24', created_at: stamp }],
    household_status: [{ household_id: HOME, member_count: 2, linked: true }],
    accounts: [
      acc(1, 'Banco', '🏦', 'debito', 3250000, '#8b9ef0'),
      acc(2, 'Billetera digital', '💰', 'debito', 480000, '#57b98c'),
      acc(3, 'Efectivo', '💵', 'debito', 120000, '#caa25d'),
      acc(4, 'Tarjeta', '💳', 'credito', -640000, '#dd6fa8', { credit_limit: 3000000, cut_day: 15, pay_day: 30, monthly_rate: 2 }),
    ],
    transactions,
    budgets: [budget(1, 'Mercado y comidas', 'Comida', 600000), budget(2, 'Transporte', 'Transporte', 150000), budget(3, 'Salidas', 'Entretenimiento', 170000)],
    envelopes: [envelope(1, 'Viaje a la costa', 'ahorro', 850000, 1), envelope(2, 'Imprevistos', 'ahorro', 500000, 1), envelope(3, 'Computador', 'ahorro', 320000, 2), envelope(4, 'Mercado', 'presupuesto', 150000, 1, id(5, 1))],
    goals: [{ id: id(7, 1), household_id: HOME, name: 'Apartamento propio', target: 12000000, target_date: null, created_at: stamp }],
    goal_contributions: [
      { id: id(8, 1), goal_id: id(7, 1), profile_id: DEMO_USER_ID, type: 'aporte', amount: 2600000, date: ago(20), created_at: stamp },
      { id: id(8, 2), goal_id: id(7, 1), profile_id: PARTNER, type: 'aporte', amount: 2100000, date: ago(12), created_at: stamp },
    ],
    income_sources: [
      { id: id(9, 1), profile_id: DEMO_USER_ID, name: 'Sueldo', amount: 3200000, frequency: 'mensual', created_at: stamp },
      { id: id(9, 2), profile_id: PARTNER, name: 'Sueldo', amount: 2400000, frequency: 'mensual', created_at: stamp },
    ],
    loans: [{ id: id(1, 3), profile_id: DEMO_USER_ID, borrower: 'Camilo', description: 'Para un repuesto', amount: 200000, paid_amount: 50000, date_lent: ago(25), due_date: ago(-10), status: 'pendiente', paid_date: null, created_at: stamp }],
    debts: [{ id: id(1, 4), profile_id: DEMO_USER_ID, title: 'Crédito del celular', description: '', creditor: 'Tienda', total_amount: 1800000, created_date: day(-3, 5), due_date: day(3, 5), account_id: id(3, 1), status: 'pagando', created_at: stamp }],
    debt_installments: [0, 1, 2, 3, 4, 5].map((i) => ({ id: id(2, 10 + i), debt_id: id(1, 4), number: i + 1, due_date: day(i - 3, 18), amount: 300000, paid: i < 3, paid_date: i < 3 ? day(i - 3, 17) : null })),
    payment_reminders: ([['Internet', 90000, 'Vivienda', 16, false], ['Energía', 110000, 'Vivienda', 22, false], ['Música', 17000, 'Suscripciones', 5, true], ['Arriendo', 900000, 'Vivienda', 2, true]] as const)
      .map(([name, amount, category, due_day, pagado], i) => ({ id: id(2, 30 + i), profile_id: DEMO_USER_ID, household_id: null, name, amount, category, frequency: 'mensual', due_day, due_date: null, reminder_days_before: 7, account_id: id(3, 1), paid_periods: pagado ? [day(0, 1).slice(0, 7)] : [], paid: false, paid_date: null, created_at: day(0, 1) + 'T00:00:00Z' })),
  };
}
