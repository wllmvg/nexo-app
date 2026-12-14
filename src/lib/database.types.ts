// Tipos escritos a mano a partir de supabase/schema.sql.
// Una vez tengas el proyecto de Supabase creado, reemplaza este archivo con
// el generado real (queda más preciso y se mantiene solo):
//   npx supabase gen types typescript --project-id TU_PROJECT_ID > src/lib/database.types.ts

export type Theme =
    | 'claridad' | 'sylveon' | 'minimal' | 'together' | 'spider' | 'kitty'
    | 'lavanda' | 'bloom' | 'aurora' | 'nocturno' | 'carbono' | 'oceano';
export type AccountType = 'debito' | 'credito';
export type TxType = 'gasto' | 'ingreso';
export type BudgetPeriod = 'mensual' | 'semanal';
export type DebtStatus = 'pendiente' | 'pagando' | 'pagada';
export type ReminderFrequency = 'mensual' | 'unica';
export type GoalMovementType = 'aporte' | 'retiro';
export type IncomeFrequency = 'mensual' | 'quincenal' | 'semanal';
export type CurrencyDecimals = 0 | 2;
export type EnvelopeKind = 'ahorro' | 'presupuesto';

export interface Household {
  id: string;
  invite_code: string;
  created_at: string;
}

export interface Profile {
  id: string;
  household_id: string;
  name: string;
  mark: string;
  app_name: string;
  theme: Theme;
  custom_primary: string | null;
  currency_symbol: string;
  currency_decimals: CurrencyDecimals;
  google_refresh_token: string | null;
  google_calendar_id: string | null;
  alexa_token_hash: string | null;
  prefs?: unknown; // ver lib/prefs.ts y supabase/prefs.sql
  created_at: string;
}

export interface Account {
  id: string;
  profile_id: string;
  name: string;
  icon: string;
  type: AccountType;
  initial_balance: number;
  balance: number;
  color: string;
  credit_limit: number | null;
  monthly_rate?: number | null;
  cut_day?: number | null;
  pay_day?: number | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  profile_id: string;
  account_id: string;
  type: TxType;
  category: string;
  subcategory: string;
  amount: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  description: string;
  tags: string[];
  attachments: unknown[];
  envelope_id: string | null;
  created_at: string;
}

export interface Envelope {
  id: string;
  profile_id: string;
  account_id: string;
  name: string;
  kind: EnvelopeKind;
  budget_id: string | null;
  balance: number;
  created_at: string;
}

export interface Budget {
  id: string;
  profile_id: string;
  name: string;
  category: string;
  subcategory: string | null;
  limit: number;
  period: BudgetPeriod;
  created_at: string;
}

export interface Debt {
  id: string;
  profile_id: string;
  title: string;
  description: string;
  creditor: string;
  total_amount: number;
  created_date: string;
  due_date: string | null;
  account_id: string | null;
  status: DebtStatus;
  created_at: string;
}

export interface DebtInstallment {
  id: string;
  debt_id: string;
  number: number;
  due_date: string;
  amount: number;
  paid: boolean;
  paid_date: string | null;
}

export type LoanStatus = 'pendiente' | 'pagado';

export interface Loan {
  id: string;
  profile_id: string;
  borrower: string;
  description: string;
  amount: number;
  paid_amount: number;                    // abonos parciales; pendiente = amount - paid_amount
  date_lent: string;
  due_date: string | null;
  status: LoanStatus;
  account_id?: string | null;             // no es columna: sale del movimiento loan-out:<id>
  paid_date: string | null;
  created_at: string;
}

export interface PaymentReminder {
  id: string;
  profile_id: string | null;
  household_id: string | null;
  name: string;
  amount: number;
  category: string;
  frequency: ReminderFrequency;
  due_day: number | null;
  due_date: string | null;
  reminder_days_before: number;
  account_id: string;
  paid_periods: string[];
  paid: boolean;
  paid_date: string | null;
  created_at: string;
}

export interface Goal {
  id: string;
  household_id: string;
  name: string;
  target: number;
  target_date: string | null;
  created_at: string;
}

export interface GoalContribution {
  id: string;
  goal_id: string;
  profile_id: string;
  type: GoalMovementType;
  amount: number;
  date: string;
  created_at: string;
}

export interface IncomeSource {
  id: string;
  profile_id: string;
  name: string;
  amount: number;
  frequency: IncomeFrequency;
  created_at: string;
}

// Forma completa de la base de datos, para tipar el cliente de Supabase.
// Nota: cada tabla necesita "Relationships: []" - es parte del contrato que
// espera @supabase/supabase-js internamente para inferir bien los tipos de
// retorno de .select()/.insert()/etc. Si lo omites, TypeScript infiere `never`
// en resultados encadenados (es justo el error que salió al buildear).
type Table<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export interface Database {
  public: {
    Tables: {
      households: Table<Household>;
      profiles: Table<Profile>;
      accounts: Table<Account>;
      transactions: Table<Transaction>;
      budgets: Table<Budget>;
      debts: Table<Debt>;
      debt_installments: Table<DebtInstallment>;
      loans: Table<Loan>;
      payment_reminders: Table<PaymentReminder>;
      goals: Table<Goal>;
      goal_contributions: Table<GoalContribution>;
      income_sources: Table<IncomeSource>;
      envelopes: Table<Envelope>;
    };
    Views: {
      household_status: { Row: { household_id: string; member_count: number; linked: boolean }; Relationships: [] };
      goal_balances: { Row: { goal_id: string; profile_id: string; balance: number }; Relationships: [] };
    };
    Functions: {
      create_household_with_invite: {
        Args: Record<string, never>;
        Returns: { id: string; invite_code: string }[];
      };
    };
  };
}
