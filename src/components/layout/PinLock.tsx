'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { logOut } from '@/lib/actions/auth';
import { hashPin } from '@/lib/pin';

// Candado de este dispositivo: tapa la app hasta escribir el PIN. No cifra nada;
// sirve para quien coja el celular desbloqueado.
export function PinLock() {
    const [locked, setLocked] = useState(false);
    const [pin, setPin] = useState('');
    const [error, setError] = useState(false);
    useEffect(() => setLocked(document.documentElement.hasAttribute('data-locked')), []);
    if (!locked) return null;

    async function check(e: FormEvent) {
        e.preventDefault();
        if ((await hashPin(pin)) !== localStorage.getItem('pinHash')) { setError(true); setPin(''); return; }
        sessionStorage.setItem('unlocked', '1');
        document.documentElement.removeAttribute('data-locked');
        setLocked(false);
    }

    return (
        <div role="dialog" aria-modal="true" aria-label="Escribe tu PIN" className="fixed inset-0 z-[100] grid place-items-center bg-surface p-6 text-center text-text">
            <div className="w-full max-w-xs space-y-4">
                <form onSubmit={check} className="space-y-3">
                    <label className="block font-semibold">
                        Escribe tu PIN
                        <input autoFocus type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setError(false); }} className="input mt-2 text-center text-2xl tracking-[0.5em]" />
                    </label>
                    {error && <p role="alert" className="text-sm text-negative">Ese no es.</p>}
                    <button type="submit" className="btn-primary w-full py-3 text-sm">Entrar</button>
                </form>
                <form action={logOut} onSubmit={() => localStorage.removeItem('pinHash')}>
                    <button type="submit" className="text-sm font-semibold text-text-soft">Olvidé el PIN: cerrar sesión</button>
                </form>
            </div>
        </div>
    );
}
