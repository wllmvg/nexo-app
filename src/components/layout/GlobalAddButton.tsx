'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { TransactionModal } from '@/components/transactions/TransactionModal';
import { TransferModal } from '@/components/accounts/TransferModal';
import { ArrowLeftRightIcon, MinusIcon, PlusIcon } from '@/components/icons';
import type { Account, Envelope, TxType } from '@/lib/database.types';

type Choice = TxType | 'transferencia';

// De abajo hacia arriba: lo más usado (gasto) queda más cerca del botón.
const OPTIONS: { id: Choice; label: string; Icon: typeof PlusIcon; tone: string }[] = [
    { id: 'transferencia', label: 'Transferencia', Icon: ArrowLeftRightIcon, tone: 'bg-primary' },
    { id: 'ingreso', label: 'Ingreso', Icon: PlusIcon, tone: 'bg-positive' },
    { id: 'gasto', label: 'Gasto', Icon: MinusIcon, tone: 'bg-negative' },
];

// Vive en el layout autenticado (no en la página de Transacciones), así que
// aparece en cualquier pantalla de la app - Dashboard, Cuentas, Deudas, etc.
export function GlobalAddButton({ accounts, envelopes }: { accounts: Account[]; envelopes: Envelope[] }) {
    const [menu, setMenu] = useState(false);
    const [choice, setChoice] = useState<Choice | null>(null);
    const root = useRef<HTMLDivElement>(null);
    const pointer = useRef('');
    const router = useRouter();

    useEffect(() => {
        if (!menu) return;
        const outside = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) setMenu(false);
        };
        const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
        window.addEventListener('pointerdown', outside);
        window.addEventListener('keydown', esc);
        return () => {
            window.removeEventListener('pointerdown', outside);
            window.removeEventListener('keydown', esc);
        };
    }, [menu]);

    // router.refresh() vuelve a pedir los datos del servidor para la página
    // actual - sin esto, si creas un movimiento desde, por ejemplo, Deudas, el
    // Dashboard no se enteraría del cambio hasta que navegaras a otro lado y
    // volvieras.
    function handleClose() {
        setChoice(null);
        router.refresh();
    }

    return (
        <MotionConfig reducedMotion="user">
            <div
                ref={root}
                onPointerEnter={(e) => e.pointerType === 'mouse' && accounts.length > 0 && setMenu(true)}
                onPointerLeave={(e) => e.pointerType === 'mouse' && setMenu(false)}
                className="fixed bottom-20 right-5 z-50 flex flex-col items-end gap-3 md:bottom-8 md:right-8"
            >
                <AnimatePresence>
                    {menu &&
                        OPTIONS.map((o, i) => {
                            const disabled = o.id === 'transferencia' && accounts.length < 2;
                            return (
                                <motion.button
                                    key={o.id}
                                    type="button"
                                    disabled={disabled}
                                    title={disabled ? 'Necesitas dos cuentas' : undefined}
                                    onClick={() => {
                                        setMenu(false);
                                        setChoice(o.id);
                                    }}
                                    initial={{ opacity: 0, y: 24, scale: 0.8 }}
                                    animate={{ opacity: disabled ? 0.5 : 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 16, scale: 0.85 }}
                                    transition={{ type: 'spring', stiffness: 420, damping: 28, delay: (OPTIONS.length - 1 - i) * 0.04 }}
                                    className="mr-1 flex origin-bottom-right items-center gap-3"
                                >
                                    <span className="rounded-sm border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-text shadow">
                                        {o.label}
                                    </span>
                                    <span className={`grid h-12 w-12 place-items-center rounded-full text-surface shadow-lg ${o.tone}`}>
                                        <o.Icon className="h-5 w-5" />
                                    </span>
                                </motion.button>
                            );
                        })}
                </AnimatePresence>
                <button
                    type="button"
                    // Con mouse el menú ya abrió al pasar encima: el clic no debe cerrarlo.
                    onPointerDown={(e) => (pointer.current = e.pointerType)}
                    onClick={(e) => setMenu((m) => (e.detail > 0 && pointer.current === 'mouse' ? true : !m))}
                    disabled={accounts.length === 0}
                    aria-expanded={menu}
                    aria-label="Nuevo movimiento"
                    title={accounts.length === 0 ? 'Agrega una cuenta primero' : undefined}
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-surface shadow-lg transition-transform hover:scale-105 disabled:opacity-50"
                >
                    <motion.span animate={{ rotate: menu ? 45 : 0 }}>
                        <PlusIcon className="h-7 w-7" />
                    </motion.span>
                </button>
            </div>
            {(choice === 'gasto' || choice === 'ingreso') && (
                <TransactionModal transaction={null} defaultType={choice} accounts={accounts} envelopes={envelopes} onClose={handleClose} />
            )}
            {choice === 'transferencia' && <TransferModal accounts={accounts} onClose={handleClose} />}
        </MotionConfig>
    );
}
