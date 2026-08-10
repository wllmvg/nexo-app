'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { updateProfileInfo, type ActionState } from '@/lib/actions/settings';
import { CheckIcon, EmojiOrIcon, AVATAR_ICON_MAP } from '@/components/icons';
import type { Profile } from '@/lib/database.types';

const AVATAR_ICONS = Object.keys(AVATAR_ICON_MAP);

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-surface disabled:opacity-60"
        >
            {pending ? 'Guardando…' : 'Guardar cambios'}
        </button>
    );
}

export function ProfileInfoSection({ profile }: { profile: Profile }) {
    const router = useRouter();
    const [state, formAction] = useFormState<ActionState, FormData>(updateProfileInfo, null);
    const [mark, setMark] = useState(profile.mark);
    const [saved, setSaved] = useState(false);
    const justSubmitted = useRef(false);

    // El nombre/ícono/nombre-de-app se muestran en Sidebar y Topbar (Server
    // Components) — sin router.refresh() el cambio no se vería hasta navegar.
    useEffect(() => {
        if (!justSubmitted.current) return;
        justSubmitted.current = false;
        if (state === null) {
            router.refresh();
            setSaved(true);
            const t = setTimeout(() => setSaved(false), 2000);
            return () => clearTimeout(t);
        }
    }, [state, router]);

    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-3 font-display text-base font-semibold">Datos del perfil</h3>
            <form action={formAction} onSubmit={() => { justSubmitted.current = true; }} className="space-y-4">
                <input type="hidden" name="mark" value={mark} />
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Nombre para mostrar</label>
                    <input
                        name="name"
                        type="text"
                        required
                        defaultValue={profile.name}
                        maxLength={24}
                        className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Ícono</label>
                    <div className="flex flex-wrap gap-2">
                        {AVATAR_ICONS.map((e) => (
                            <button
                                key={e}
                                type="button"
                                onClick={() => setMark(e)}
                                className={`flex h-9 w-9 items-center justify-center rounded-sm border ${mark === e ? 'border-primary bg-surface-alt' : 'border-border'}`}
                            >
                                <EmojiOrIcon value={e} map={AVATAR_ICON_MAP} className="h-[18px] w-[18px]" />
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="mb-1 block text-xs font-semibold text-text-soft">Nombre de la app en el menú</label>
                    <input
                        name="appName"
                        type="text"
                        required
                        defaultValue={profile.app_name}
                        maxLength={40}
                        className="w-full rounded-sm border border-border bg-surface-alt px-3 py-2.5 text-sm"
                    />
                </div>
                {state?.error && <p className="text-sm text-negative">{state.error}</p>}
                {saved && <p className="flex items-center gap-1.5 text-sm text-positive"><CheckIcon className="h-4 w-4" /> Guardado</p>}
                <SubmitButton />
            </form>
        </div>
    );
}