// Preferencias guardadas en profiles.prefs (jsonb, ver supabase/prefs.sql).
// Todo es opcional: sin la columna o vacío se usan estos valores.
export type CustomCategory = { name: string; type: 'gasto' | 'ingreso'; subs?: string[] };

export type Prefs = {
    monthStartDay: 1 | 15 | 25 | 30;
    defaultAccountId: string;
    splitDefault: 'sueldo' | 'mitad';
    notifyReminders: boolean;
    notifyBudgetPct: 0 | 80 | 90 | 100; // 0 = sin avisos
    notifyInstallments: boolean;
    weeklyEmail: boolean;
    customCategories: CustomCategory[];
    hiddenCategories: string[];
};

export function parsePrefs(raw: unknown): Prefs {
    const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const oneOf = <T,>(v: unknown, options: readonly T[], fallback: T) => (options.includes(v as T) ? (v as T) : fallback);
    const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);
    return {
        monthStartDay: oneOf(p.monthStartDay, [1, 15, 25, 30] as const, 1),
        defaultAccountId: typeof p.defaultAccountId === 'string' ? p.defaultAccountId : '',
        splitDefault: oneOf(p.splitDefault, ['sueldo', 'mitad'] as const, 'sueldo'),
        notifyReminders: bool(p.notifyReminders, true),
        notifyBudgetPct: oneOf(p.notifyBudgetPct, [0, 80, 90, 100] as const, 80),
        notifyInstallments: bool(p.notifyInstallments, true),
        weeklyEmail: bool(p.weeklyEmail, false),
        customCategories: Array.isArray(p.customCategories)
            ? (p.customCategories as CustomCategory[]).filter((c) => c && typeof c.name === 'string' && (c.type === 'gasto' || c.type === 'ingreso'))
            : [],
        hiddenCategories: Array.isArray(p.hiddenCategories) ? (p.hiddenCategories as unknown[]).filter((c): c is string => typeof c === 'string') : [],
    };
}
