'use client';

// Contenidos que se abren dentro de una fila de Configuración.
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useFormState } from 'react-dom';
import { useRouter } from 'next/navigation';
import { changePassword, type AuthFormState } from '@/lib/actions/auth';
import { joinHousehold, unlinkHousehold, updateTheme, type ActionState } from '@/lib/actions/settings';
import { addCategory, deleteAccount, importTransactions, renameCategory, savePrefs } from '@/lib/actions/prefs';
import { useCategories, usePrefs } from '@/components/shared/PrefsProvider';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { categoriesForType } from '@/lib/categories';
import { parseAmount, parseCsv, parseDate } from '@/lib/csv';
import { THEMES } from '@/lib/themes';
import type { Theme } from '@/lib/database.types';
import { action, danger, field, Select } from './ui';

const Message = ({ error, ok }: { error?: string | null; ok?: string | null }) => (
    <>
        {error && <p role="alert" className="mt-2 text-sm text-negative">{error}</p>}
        {ok && <p role="status" className="mt-2 text-sm text-positive">{ok}</p>}
    </>
);

export function PasswordPanel() {
    const [state, formAction] = useFormState<AuthFormState, FormData>(changePassword, null);
    const form = useRef<HTMLFormElement>(null);
    useEffect(() => { if (state?.message) form.current?.reset(); }, [state]);
    return (
        <form ref={form} action={formAction} className="max-w-sm space-y-2">
            <input name="current" type="password" required autoComplete="current-password" placeholder="Contraseña actual" aria-label="Contraseña actual" className="input" />
            <input name="next" type="password" required minLength={8} autoComplete="new-password" placeholder="Nueva (mínimo 8)" aria-label="Contraseña nueva" className="input" />
            <button type="submit" className="btn-primary px-4 py-2.5 text-sm">Guardar contraseña</button>
            <Message error={state?.error} ok={state?.message} />
        </form>
    );
}

export function ThemePanel({ theme, customColor }: { theme: Theme; customColor: string }) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    async function apply(next: Theme, color: string) {
        const data = new FormData();
        data.set('theme', next);
        data.set('customPrimary', next === 'minimal' ? color : '');
        const res = await updateTheme(null, data);
        if (res?.error) setError(res.error);
        else router.refresh();
    }
    return (
        <div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {THEMES.map((t) => (
                    <button key={t.id} type="button" aria-pressed={theme === t.id} onClick={() => apply(t.id, customColor)} className={`rounded-[10px] border-2 p-3 text-left ${theme === t.id ? 'border-primary' : 'border-border'}`}>
                        <span className="mb-2 flex gap-1">
                            {t.swatches.map((c) => <span key={c} className="h-4 w-4 rounded-full" style={{ background: c }} />)}
                        </span>
                        <span className="text-xs font-semibold">{t.label}</span>
                    </button>
                ))}
            </div>
            {theme === 'minimal' && (
                <label className="mt-3 flex items-center gap-3 text-xs text-text-soft">
                    <input type="color" defaultValue={customColor} onBlur={(e) => apply('minimal', e.target.value)} className="h-9 w-9 rounded-sm border border-border" />
                    Color principal
                </label>
            )}
            <Message error={error} />
        </div>
    );
}

export function CategoriesPanel() {
    const router = useRouter();
    const { hiddenCategories } = usePrefs();
    const [type, setType] = useState<'gasto' | 'ingreso'>('gasto');
    const visible = Object.keys(useCategories(type));
    const hidden = Object.keys(categoriesForType(type)).filter((c) => hiddenCategories.includes(c));
    const [name, setName] = useState('');
    const [editing, setEditing] = useState<{ from: string; to: string } | null>(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function run(task: () => Promise<{ error?: string }>) {
        setPending(true);
        const res = await task();
        setPending(false);
        setError(res.error ?? null);
        if (!res.error) { setName(''); setEditing(null); router.refresh(); }
    }

    return (
        <div>
            <div className="mb-2 flex gap-2">
                {(['gasto', 'ingreso'] as const).map((t) => (
                    <button key={t} type="button" aria-pressed={type === t} onClick={() => { setType(t); setEditing(null); }} className={`${action} ${type === t ? '!bg-primary !text-surface' : ''}`}>
                        {t === 'gasto' ? 'De gasto' : 'De ingreso'}
                    </button>
                ))}
            </div>
            <ul className="divide-y divide-border">
                {visible.map((c) => (
                    <li key={c} className="flex flex-wrap items-center justify-between gap-2 py-2">
                        {editing?.from === c ? (
                            <form className="flex flex-1 flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); run(() => renameCategory(c, editing.to, type)); }}>
                                <input autoFocus aria-label="Nuevo nombre" value={editing.to} maxLength={30} onChange={(e) => setEditing({ from: c, to: e.target.value })} className={`${field} flex-1`} />
                                <button type="submit" disabled={pending} className={action}>Guardar</button>
                                <button type="button" onClick={() => setEditing(null)} className={action}>Cancelar</button>
                            </form>
                        ) : (
                            <>
                                <span className="text-sm font-semibold">{c}</span>
                                <span className="flex gap-2">
                                    <button type="button" onClick={() => setEditing({ from: c, to: c })} className={action}>Renombrar</button>
                                    <button type="button" disabled={pending || visible.length === 1} onClick={() => run(() => savePrefs({ hiddenCategories: [...hiddenCategories, c] }))} className={action}>Ocultar</button>
                                </span>
                            </>
                        )}
                    </li>
                ))}
                {hidden.map((c) => (
                    <li key={c} className="flex items-center justify-between gap-2 py-2">
                        <span className="text-sm text-text-soft">{c} (oculta)</span>
                        <button type="button" disabled={pending} onClick={() => run(() => savePrefs({ hiddenCategories: hiddenCategories.filter((h) => h !== c) }))} className={action}>Mostrar</button>
                    </li>
                ))}
            </ul>
            <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); run(() => addCategory(name, type)); }}>
                <input aria-label="Nombre de la categoría nueva" placeholder="Categoría nueva" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} className={`${field} flex-1`} />
                <button type="submit" disabled={pending} className={action}>Agregar</button>
            </form>
            <p className="mt-2 text-xs text-text-soft">Alexa sigue usando las categorías originales.</p>
            <Message error={error} />
        </div>
    );
}

export function LinkPanel({ linked, partnerName, inviteCode }: { linked: boolean; partnerName: string | null; inviteCode: string | null }) {
    const router = useRouter();
    const [copied, setCopied] = useState(false);
    const [confirm, setConfirm] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [join, joinAction] = useFormState<ActionState, FormData>(joinHousehold, null);
    useEffect(() => { if (join === null) router.refresh(); }, [join, router]);

    async function unlink() {
        const res = await unlinkHousehold();
        setConfirm(false);
        if (res.error) setError(res.error);
        else router.refresh();
    }

    if (linked) {
        return (
            <div>
                <p className="mb-2 text-sm text-text-soft">Vinculado con <b className="text-text">{partnerName}</b>. Comparten Metas, Gastos compartidos y los pagos marcados &quot;en pareja&quot;.</p>
                <button type="button" onClick={() => setConfirm(true)} className={danger}>Desvincular</button>
                <Message error={error} />
                {confirm && <ConfirmModal message="¿Desvincularte? Dejarás de compartir Metas y Gastos compartidos con tu pareja." confirmLabel="Desvincular" onConfirm={unlink} onCancel={() => setConfirm(false)} />}
            </div>
        );
    }
    return (
        <div className="space-y-3">
            <p className="text-sm text-text-soft">Comparte tu código, o escribe el de tu pareja.</p>
            <div className="flex items-center gap-2">
                <code className="flex-1 rounded-[10px] border border-border bg-surface-alt py-2 text-center text-lg font-bold tracking-widest">{inviteCode ?? '-'}</code>
                <button type="button" disabled={!inviteCode} className={action} onClick={async () => { await navigator.clipboard.writeText(inviteCode!); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                    {copied ? 'Copiado' : 'Copiar'}
                </button>
            </div>
            <form action={joinAction} className="flex gap-2">
                <input name="inviteCode" required maxLength={6} placeholder="Código de tu pareja" aria-label="Código de tu pareja" className={`${field} min-w-0 flex-1 uppercase`} />
                <button type="submit" className={action}>Vincular</button>
            </form>
            <Message error={join?.error} />
        </div>
    );
}

export function ImportPanel({ accounts }: { accounts: { id: string; name: string }[] }) {
    const router = useRouter();
    const [rows, setRows] = useState<string[][]>([]);
    const [columns, setColumns] = useState({ date: 0, description: 1, amount: 2 });
    const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [done, setDone] = useState<string | null>(null);

    async function load(e: ChangeEvent<HTMLInputElement>) {
        setError(null);
        setDone(null);
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 1_000_000) { setError('El archivo pasa de 1 MB.'); return; }
        const parsed = parseCsv(await file.text());
        if (parsed.length < 2) { setError('El archivo no tiene movimientos.'); return; }
        const find = (re: RegExp, fallback: number) => { const i = parsed[0]!.findIndex((h) => re.test(h)); return i < 0 ? fallback : i; };
        setColumns({ date: find(/fecha|date/i, 0), description: find(/descrip|concepto|detalle/i, 1), amount: find(/monto|valor|importe|amount/i, 2) });
        setRows(parsed);
    }

    const data = rows.slice(1).map((r) => ({ date: r[columns.date] ?? '', description: r[columns.description] ?? '', amount: r[columns.amount] ?? '' }));
    const bad = data.filter((r) => !parseDate(r.date) || !parseAmount(r.amount)).length;

    async function submit(e: FormEvent) {
        e.preventDefault();
        setPending(true);
        const res = await importTransactions(accountId, data);
        setPending(false);
        setError(res.error ?? null);
        if (!res.error) { setRows([]); setDone(`Se importaron ${res.count} movimientos.`); router.refresh(); }
    }

    return (
        <form onSubmit={submit} className="space-y-3">
            <p className="text-sm text-text-soft">Archivo CSV con encabezados. Fechas día/mes/año. Los montos negativos entran como gasto.</p>
            <input type="file" accept=".csv,text/csv" onChange={load} aria-label="Archivo del banco" className="block w-full text-sm" />
            {rows.length > 0 && (
                <>
                    <div className="flex flex-wrap gap-2">
                        {([['date', 'Fecha'], ['description', 'Descripción'], ['amount', 'Monto']] as const).map(([key, text]) => (
                            <label key={key} className="text-xs font-semibold text-text-soft">
                                {text}
                                <span className="mt-1 block">
                                    <Select label={`Columna de ${text}`} value={String(columns[key])} onChange={(v) => setColumns({ ...columns, [key]: Number(v) })} options={rows[0]!.map((h, i) => [String(i), h || `Columna ${i + 1}`] as const)} />
                                </span>
                            </label>
                        ))}
                        <label className="text-xs font-semibold text-text-soft">
                            Cuenta
                            <span className="mt-1 block"><Select label="Cuenta" value={accountId} onChange={setAccountId} options={accounts.map((a) => [a.id, a.name] as const)} /></span>
                        </label>
                    </div>
                    <ul className="text-xs text-text-soft">
                        {data.slice(0, 3).map((r, i) => <li key={i}>{parseDate(r.date) ?? 'fecha?'} · {r.description} · {parseAmount(r.amount) ?? 'monto?'}</li>)}
                    </ul>
                    {bad > 0 && <p className="text-sm text-negative">{bad} fila(s) con fecha o monto que no se entienden. Revisa las columnas.</p>}
                    <p className="text-xs text-text-soft">Cambia el saldo de la cuenta. Si subes el mismo archivo dos veces, quedan duplicados.</p>
                    <button type="submit" disabled={pending || bad > 0 || !accountId} className="btn-primary px-4 py-2.5 text-sm">{pending ? 'Importando…' : `Importar ${data.length}`}</button>
                </>
            )}
            <Message error={error} ok={done} />
        </form>
    );
}

export function DeleteAccountPanel() {
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState(false);
    const [error, setError] = useState<string | null>(null);
    return (
        <form onSubmit={(e) => { e.preventDefault(); setConfirm(true); }} className="flex max-w-sm flex-wrap gap-2">
            <input type="password" required autoComplete="current-password" placeholder="Tu contraseña" aria-label="Tu contraseña" value={password} onChange={(e) => setPassword(e.target.value)} className={`${field} min-w-0 flex-1`} />
            <button type="submit" className={danger}>Eliminar para siempre</button>
            <Message error={error} />
            {confirm && (
                <ConfirmModal
                    message="¿Eliminar tu cuenta? Se borran tus datos y tu acceso. No se puede deshacer."
                    confirmLabel="Sí, eliminar"
                    onConfirm={async () => { setConfirm(false); const res = await deleteAccount(password); if (res?.error) setError(res.error); }}
                    onCancel={() => setConfirm(false)}
                />
            )}
        </form>
    );
}
