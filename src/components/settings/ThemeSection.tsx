'use client';

import { useState } from 'react';
import { setColorMode, useColorMode } from '@/lib/color-mode';
import { useRouter } from 'next/navigation';
import { updateTheme } from '@/lib/actions/settings';
import { THEMES } from '@/lib/themes';
import { SunIcon, MoonIcon } from '@/components/icons';
import type { Profile, Theme } from '@/lib/database.types';

// Mismo interruptor que la barra superior (ver lib/color-mode.ts): comparten
// estado, así que cambiar uno actualiza el otro.
function ColorModeToggle() {
    const mode = useColorMode();
    if (!mode) return null;

    return (
        <button
            type="button"
            onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setColorMode(mode === 'dark' ? 'light' : 'dark', { x: r.left + r.width / 2, y: r.top + r.height / 2 });
            }}
            className="mb-4 flex items-center gap-2 rounded-sm border border-border bg-surface-alt px-3 py-2 text-xs font-semibold"
        >
            {mode === 'dark' ? <MoonIcon className="h-4 w-4" /> : <SunIcon className="h-4 w-4" />}
            {mode === 'dark' ? 'Modo oscuro' : 'Modo claro'} — cambiar
        </button>
    );
}

// El tema activo vive en profile.theme, que lee el layout (Server Component)
// para poner data-theme en el <div> raíz — por eso, tras guardar, hace falta
// router.refresh() para que el cambio se vea sin recargar la página entera.
export function ThemeSection({ profile }: { profile: Profile }) {
    const router = useRouter();
    const [theme, setTheme] = useState<Theme>(profile.theme);
    const [customColor, setCustomColor] = useState(profile.custom_primary ?? '#d8d0bd');
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function apply(nextTheme: Theme, nextColor: string) {
        setPending(true);
        setError(null);
        const formData = new FormData();
        formData.set('theme', nextTheme);
        formData.set('customPrimary', nextTheme === 'minimal' ? nextColor : '');
        const res = await updateTheme(null, formData);
        setPending(false);
        if (res?.error) setError(res.error);
        else router.refresh();
    }

    function selectTheme(id: Theme) {
        setTheme(id);
        apply(id, customColor);
    }
    function handleColorChange(hex: string) {
        setCustomColor(hex);
        if (theme === 'minimal') apply(theme, hex);
    }

    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-3 font-display text-base font-semibold">Tema</h3>
            <ColorModeToggle />
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {THEMES.map((t) => (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => selectTheme(t.id)}
                        disabled={pending}
                        className={`rounded-sm border p-3 text-left disabled:opacity-60 ${theme === t.id ? 'border-primary' : 'border-border'}`}
                    >
                        <div className="mb-2 flex gap-1">
                            {t.swatches.map((c) => (
                                <span key={c} className="h-4 w-4 rounded-full" style={{ background: c }} />
                            ))}
                        </div>
                        <div className="text-xs font-semibold">{t.label}</div>
                    </button>
                ))}
            </div>
            {theme === 'minimal' && (
                <div className="mt-4 flex items-center gap-3">
                    <input
                        type="color"
                        value={customColor}
                        onChange={(e) => handleColorChange(e.target.value)}
                        className="h-9 w-9 rounded-sm border border-border"
                    />
                    <span className="text-xs text-text-soft">Color principal del tema minimalista</span>
                </div>
            )}
            {error && <p className="mt-3 text-sm text-negative">{error}</p>}
        </div>
    );
}