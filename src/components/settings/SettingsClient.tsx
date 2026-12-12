'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { logOut, logOutEverywhere } from '@/lib/actions/auth';
import { resetFinances, updateCurrency, updateProfileInfo } from '@/lib/actions/settings';
import { savePrefs, setStartPage } from '@/lib/actions/prefs';
import { generateAlexaToken, revokeAlexaToken } from '@/lib/actions/alexa';
import { disconnectGoogleCalendar } from '@/lib/actions/google';
import { usePrefs } from '@/components/shared/PrefsProvider';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { AVATAR_ICON_MAP, EmojiOrIcon } from '@/components/icons';
import { setColorMode, followSystemColorMode, useColorMode } from '@/lib/color-mode';
import { DASHBOARD_KEY } from '@/lib/dashboard-key';
import { hashPin } from '@/lib/pin';
import type { Prefs } from '@/lib/prefs';
import type { Profile } from '@/lib/database.types';
import { SettingsShell } from './SettingsShell';
import { action, danger, field, Card, Expand, Row, Select, Switch } from './ui';
import { CategoriesPanel, DeleteAccountPanel, ImportPanel, LinkPanel, PasswordPanel, ThemePanel } from './panels';

// Solo lo que la pantalla necesita: el perfil completo trae tokens que no deben
// llegar al navegador.
export type SettingsProfile = Pick<Profile, 'name' | 'mark' | 'app_name' | 'theme' | 'custom_primary' | 'currency_symbol' | 'currency_decimals'>;

type Confirm = { message: string; label: string; run: () => Promise<unknown> } | null;

export function SettingsClient(props: {
    profile: SettingsProfile;
    email: string;
    linked: boolean;
    partnerName: string | null;
    inviteCode: string | null;
    accounts: { id: string; name: string }[];
    googleConnected: boolean;
    alexaConnected: boolean;
    startPage: string;
    emailReady: boolean;
    version: string;
}) {
    const { profile, email, accounts } = props;
    const router = useRouter();
    const prefs = usePrefs();
    const mode = useColorMode();
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [confirm, setConfirm] = useState<Confirm>(null);
    const [token, setToken] = useState<string | null>(null);
    const [startPage, setStart] = useState(props.startPage);
    // Lo de este dispositivo vive en localStorage.
    const [device, setDevice] = useState({ system: false, size: '', calm: false, hide: true, pin: false });
    const [newPin, setNewPin] = useState('');

    useEffect(() => {
        const get = (k: string) => localStorage.getItem(k);
        setDevice({ system: !get('colorScheme'), size: get('textSize') ?? '', calm: get('calm') === '1', hide: get('showAmounts') !== '1', pin: !!get('pinHash') });
    }, [mode]);

    async function done(task: Promise<{ error?: string } | null | void>) {
        const res = await task;
        setError(res?.error ?? null);
        if (!res?.error) router.refresh();
    }
    const pref = (patch: Partial<Prefs>) => done(savePrefs(patch));

    function saveProfile(patch: Partial<SettingsProfile>) {
        const next = { ...profile, ...patch };
        const data = new FormData();
        data.set('name', next.name);
        data.set('mark', next.mark);
        data.set('appName', next.app_name);
        done(updateProfileInfo(null, data));
    }
    function saveCurrency(symbol: string, decimals: number) {
        const data = new FormData();
        data.set('symbol', symbol);
        data.set('decimals', String(decimals));
        done(updateCurrency(null, data));
    }
    function textInput(label: string, value: string, max: number, save: (v: string) => void) {
        return (
            <input
                key={value}
                aria-label={label}
                defaultValue={value}
                maxLength={max}
                onBlur={(e) => e.target.value.trim() && e.target.value !== value && save(e.target.value.trim())}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                className={`${field} w-32`}
            />
        );
    }
    function setLocal(key: string, value: string, patch: Partial<typeof device>) {
        localStorage.setItem(key, value);
        setDevice((d) => ({ ...d, ...patch }));
    }
    async function activatePin() {
        if (!/^\d{4,6}$/.test(newPin)) { setError('El PIN son de 4 a 6 números.'); return; }
        localStorage.setItem('pinHash', await hashPin(newPin));
        sessionStorage.setItem('unlocked', '1');
        setDevice((d) => ({ ...d, pin: true }));
        setNewPin('');
        setError(null);
    }

    const sections = [
        {
            title: 'Cuenta',
            desc: 'Tu perfil y tu acceso',
            content: (
                <>
                    <Row title="Nombre para mostrar" desc="Como te ve tu pareja">{textInput('Nombre para mostrar', profile.name, 24, (name) => saveProfile({ name }))}</Row>
                    <Expand title="Ícono de perfil" label="Cambiar">
                        <div className="flex flex-wrap gap-2">
                            {Object.keys(AVATAR_ICON_MAP).map((e) => (
                                <button key={e} type="button" aria-label={`Ícono ${e}`} aria-pressed={profile.mark === e} onClick={() => saveProfile({ mark: e })} className={`grid h-11 w-11 place-items-center rounded-[10px] border-2 ${profile.mark === e ? 'border-primary bg-surface-alt' : 'border-border'}`}>
                                    <EmojiOrIcon value={e} map={AVATAR_ICON_MAP} className="h-5 w-5" />
                                </button>
                            ))}
                        </div>
                    </Expand>
                    <Row title="Nombre de la app en el menú">{textInput('Nombre de la app', profile.app_name, 40, (app_name) => saveProfile({ app_name }))}</Row>
                    <Row title="Correo" desc="El que usas para entrar"><span className="break-all text-xs text-text-soft">{email}</span></Row>
                    <Expand title="Contraseña" label="Cambiar"><PasswordPanel /></Expand>
                    <Row title="Cerrar sesión" desc="Solo en este dispositivo">
                        <form action={logOut}><button type="submit" className={action}>Salir</button></form>
                    </Row>
                    <Row title="Cerrar en todos los dispositivos" desc="Si perdiste el celular">
                        <button type="button" className={action} onClick={() => setConfirm({ message: '¿Cerrar la sesión en todos tus dispositivos, incluido este?', label: 'Cerrar todas', run: logOutEverywhere })}>Cerrar todas</button>
                    </Row>
                </>
            ),
        },
        {
            title: 'Apariencia',
            desc: 'Tema, letra y pantalla de inicio',
            content: (
                <>
                    <Expand title="Tema de color" label="Elegir"><ThemePanel theme={profile.theme} customColor={profile.custom_primary ?? '#d8d0bd'} /></Expand>
                    <Row title="Modo">
                        <Select
                            label="Modo"
                            value={device.system ? 'system' : mode ?? 'light'}
                            options={[['light', 'Claro'], ['dark', 'Oscuro'], ['system', 'Como mi celular']]}
                            onChange={(v) => {
                                setDevice((d) => ({ ...d, system: v === 'system' }));
                                if (v === 'system') followSystemColorMode();
                                else setColorMode(v as 'light' | 'dark');
                            }}
                        />
                    </Row>
                    <Row title="Tamaño de letra">
                        <Select label="Tamaño de letra" value={device.size} options={[['', 'Normal'], ['112.5%', 'Grande'], ['125%', 'Muy grande']]} onChange={(size) => { setLocal('textSize', size, { size }); document.documentElement.style.fontSize = size; }} />
                    </Row>
                    <Row title="Menos animaciones">
                        <Switch label="Menos animaciones" on={device.calm} onChange={(calm) => { setLocal('calm', calm ? '1' : '0', { calm }); document.documentElement.toggleAttribute('data-calm', calm); }} />
                    </Row>
                    <Row title="Abrir la app en" desc="Al entrar o al abrir la dirección principal">
                        <Select label="Abrir la app en" value={startPage} options={[['/dashboard', 'Inicio'], ['/transacciones', 'Transacciones'], ['/presupuestos', 'Presupuestos']]} onChange={(v) => { setStart(v); setStartPage(v); }} />
                    </Row>
                    <Row title="Diseño del inicio" desc="Volver a las tarjetas originales">
                        <button type="button" className={action} onClick={() => { localStorage.removeItem(DASHBOARD_KEY); setNotice('El inicio volvió a su orden original.'); }}>Restablecer</button>
                    </Row>
                </>
            ),
        },
        {
            title: 'Dinero y formato',
            desc: 'Cómo se muestran y registran los montos',
            content: (
                <>
                    <Row title="Símbolo de moneda">{textInput('Símbolo de moneda', profile.currency_symbol, 5, (s) => saveCurrency(s, profile.currency_decimals))}</Row>
                    <Row title="Mostrar decimales">
                        <Switch label="Mostrar decimales" on={profile.currency_decimals > 0} onChange={(on) => saveCurrency(profile.currency_symbol, on ? 2 : 0)} />
                    </Row>
                    <Row title="Mi mes empieza el día" desc="Útil si te pagan el 15">
                        <Select label="Mi mes empieza el día" value={String(prefs.monthStartDay)} options={[['1', '1'], ['15', '15'], ['25', '25'], ['30', '30']]} onChange={(v) => pref({ monthStartDay: Number(v) as Prefs['monthStartDay'] })} />
                    </Row>
                    <Row title="Cuenta por defecto" desc="Al registrar un gasto">
                        <Select label="Cuenta por defecto" value={prefs.defaultAccountId} options={[['', 'La primera'], ...accounts.map((a) => [a.id, a.name] as const)]} onChange={(defaultAccountId) => pref({ defaultAccountId })} />
                    </Row>
                    <Expand title="Mis categorías" desc="Crear, renombrar y ocultar" label="Administrar"><CategoriesPanel /></Expand>
                </>
            ),
        },
        {
            title: 'Avisos',
            desc: 'Qué te recuerda la campana',
            content: (
                <>
                    <Row title="Pagos por vencer"><Switch label="Pagos por vencer" on={prefs.notifyReminders} onChange={(notifyReminders) => pref({ notifyReminders })} /></Row>
                    <Row title="Presupuestos al límite" desc="Avisar cuando llegue a">
                        <Select label="Presupuestos al límite" value={String(prefs.notifyBudgetPct)} options={[['80', '80%'], ['90', '90%'], ['100', '100%'], ['0', 'No avisar']]} onChange={(v) => pref({ notifyBudgetPct: Number(v) as Prefs['notifyBudgetPct'] })} />
                    </Row>
                    <Row title="Cuotas de tarjetas y deudas"><Switch label="Cuotas de tarjetas y deudas" on={prefs.notifyInstallments} onChange={(notifyInstallments) => pref({ notifyInstallments })} /></Row>
                    <Row title="Resumen semanal por correo" desc={props.emailReady ? 'Cada lunes' : 'Aún falta configurar el servicio de correo'}>
                        <Switch label="Resumen semanal por correo" on={prefs.weeklyEmail} onChange={(weeklyEmail) => pref({ weeklyEmail })} />
                    </Row>
                </>
            ),
        },
        {
            title: 'Privacidad y seguridad',
            desc: 'Quién ve tus montos',
            content: (
                <>
                    <Row title="Ocultar montos al abrir" desc="El total ahorrado se muestra al tocar el ojo">
                        <Switch label="Ocultar montos al abrir" on={device.hide} onChange={(hide) => setLocal('showAmounts', hide ? '0' : '1', { hide })} />
                    </Row>
                    <Row
                        title="Pedir PIN al abrir"
                        desc="En este dispositivo"
                        below={!device.pin && (
                            <div className="flex gap-2">
                                <input type="password" inputMode="numeric" autoComplete="off" maxLength={6} aria-label="PIN nuevo" placeholder="4 a 6 números" value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))} className={`${field} w-40`} />
                                <button type="button" className={action} onClick={activatePin}>Activar</button>
                            </div>
                        )}
                    >
                        {device.pin && <button type="button" className={action} onClick={() => { localStorage.removeItem('pinHash'); setDevice((d) => ({ ...d, pin: false })); }}>Quitar PIN</button>}
                    </Row>
                </>
            ),
        },
        {
            title: 'Pareja',
            desc: 'Vínculo y gastos compartidos',
            content: (
                <>
                    <Expand title="Vínculo con tu pareja" desc={props.linked ? `Vinculado con ${props.partnerName}` : 'Código para vincularse'} label="Gestionar">
                        <LinkPanel linked={props.linked} partnerName={props.partnerName} inviteCode={props.inviteCode} />
                    </Expand>
                    <Row title="Reparto por defecto">
                        <Select label="Reparto por defecto" value={prefs.splitDefault} options={[['sueldo', 'Según lo que ganan'], ['mitad', 'Mitad y mitad']]} onChange={(v) => pref({ splitDefault: v as Prefs['splitDefault'] })} />
                    </Row>
                </>
            ),
        },
        {
            title: 'Conexiones',
            desc: 'Alexa y Google Calendar',
            content: (
                <>
                    <Row title="Google Calendar" desc={props.googleConnected ? 'Conectado' : 'Pagos y deudas como eventos'}>
                        {props.googleConnected ? (
                            <button type="button" className={danger} onClick={() => setConfirm({ message: '¿Desconectar Google Calendar?', label: 'Desconectar', run: () => done(disconnectGoogleCalendar()) })}>Desconectar</button>
                        ) : (
                            <a href="/api/google/connect" className={action}>Conectar</a>
                        )}
                    </Row>
                    <Row
                        title="Alexa"
                        desc="Registrar hablando. Quien tenga la clave puede hacerlo a tu nombre."
                        below={token && (
                            <div className="rounded-[10px] border border-border bg-surface-alt p-3">
                                <p className="mb-1 text-sm font-semibold">Cópiala ahora en la skill: no se vuelve a mostrar.</p>
                                <code className="block select-all break-all text-sm">{token}</code>
                            </div>
                        )}
                    >
                        <span className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                className={action}
                                onClick={() => {
                                    const generate = async () => { const res = await generateAlexaToken(); setToken(res.token ?? null); await done(Promise.resolve(res)); };
                                    if (props.alexaConnected) setConfirm({ message: '¿Generar una clave nueva? La actual deja de funcionar.', label: 'Generar', run: generate });
                                    else generate();
                                }}
                            >
                                {props.alexaConnected ? 'Clave nueva' : 'Generar clave'}
                            </button>
                            {props.alexaConnected && (
                                <button type="button" className={danger} onClick={() => setConfirm({ message: '¿Desconectar Alexa?', label: 'Desconectar', run: async () => { setToken(null); await done(revokeAlexaToken()); } })}>Desconectar</button>
                            )}
                        </span>
                    </Row>
                </>
            ),
        },
        {
            title: 'Mis datos',
            desc: 'Descargar o borrar',
            content: (
                <>
                    <Row title="Exportar movimientos" desc="Archivo para Excel"><a href="/api/export?type=csv" download className={action}>Descargar</a></Row>
                    <Row title="Copia de todos mis datos"><a href="/api/export?type=json" download className={action}>Descargar</a></Row>
                    <Expand title="Importar extracto del banco" desc="Archivo CSV" label="Subir"><ImportPanel accounts={accounts} /></Expand>
                    <Row title="Empezar de cero" desc="Borra tus finanzas, no tu cuenta">
                        <button type="button" className={danger} onClick={() => setConfirm({ message: '¿Borrar todos tus datos financieros? No se puede deshacer.', label: 'Sí, borrar todo', run: () => done(resetFinances()) })}>Resetear</button>
                    </Row>
                    <Expand title="Eliminar mi cuenta" desc="Borra todo, incluido el acceso" label="Eliminar" tone="danger"><DeleteAccountPanel /></Expand>
                </>
            ),
        },
        {
            title: 'Ayuda',
            desc: 'Guía y soporte',
            content: (
                <>
                    <Expand title="Cómo se usa Nexo" desc="Incluye la división de gastos" label="Ver guía">
                        <dl className="space-y-2 text-sm">
                            {[
                                ['Tienes', 'La plata de tus cuentas sin contar lo que ahorraste o separaste.'],
                                ['Ahorrar y separar', 'Ahorrar guarda para después; separar deja lista la plata de un presupuesto. En los dos casos sigue en tu cuenta.'],
                                ['Gastos compartidos', 'Divide según lo que gana cada uno, mitad y mitad o a tu manera. Cada quien guarda su parte.'],
                                ['Pagos recurrentes', 'Están en Deudas. Toca el círculo para marcarlos como pagados.'],
                            ].map(([t, d]) => (
                                <div key={t}><dt className="font-semibold">{t}</dt><dd className="text-text-soft">{d}</dd></div>
                            ))}
                        </dl>
                    </Expand>
                    <Expand title="Alexa" desc="Qué le puedes pedir" label="Ver">
                        <ul className="list-disc pl-5 text-sm text-text-soft">
                            <li>Registrar un gasto, diciendo el monto y la cuenta</li>
                            <li>Anotar que alguien te debe</li>
                            <li>Crear un pago mensual</li>
                            <li>Preguntar tus saldos</li>
                            <li>Borrar un movimiento</li>
                        </ul>
                    </Expand>
                    <Row title="Versión de la app"><span className="text-xs text-text-soft">{props.version}</span></Row>
                </>
            ),
        },
    ];

    return (
        <>
            <SettingsShell
                header={{ name: profile.name, email, mark: profile.mark }}
                sections={sections.map((s) => ({ ...s, content: <Card title={s.title} desc={s.desc}>{s.content}</Card> }))}
            />
            {(error || notice) && (
                <p role={error ? 'alert' : 'status'} className={`fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md rounded-[10px] border border-border bg-surface p-3 text-sm font-semibold shadow-lg ${error ? 'text-negative' : 'text-positive'}`}>
                    {error ?? notice}
                    <button type="button" onClick={() => { setError(null); setNotice(null); }} className="ml-3 underline">Cerrar</button>
                </p>
            )}
            {confirm && (
                <ConfirmModal message={confirm.message} confirmLabel={confirm.label} onConfirm={async () => { const run = confirm.run; setConfirm(null); await run(); }} onCancel={() => setConfirm(null)} />
            )}
        </>
    );
}
