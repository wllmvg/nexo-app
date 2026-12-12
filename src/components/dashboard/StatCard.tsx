'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';
import { EyeIcon, EyeOffIcon } from '@/components/icons';
import { formatCurrency } from '@/lib/format';
import type { Profile } from '@/lib/database.types';

type Money = { amount: number; profile: Pick<Profile, 'currency_symbol' | 'currency_decimals'> };

// Cuando el monto cambia (p. ej. llega un gasto desde Alexa) cuenta desde el
// valor anterior hasta el nuevo en vez de saltar. La primera carga se pinta
// ya con el valor final (sin parpadeo de 0).
function CountingMoney({ amount, profile }: Money) {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(amount);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce || from.current === amount) {
      el.textContent = formatCurrency(amount, profile);
      from.current = amount;
      return;
    }
    const c = animate(from.current, amount, {
      type: 'spring', stiffness: 90, damping: 20,
      onUpdate: (v) => { from.current = v; el.textContent = formatCurrency(v, profile); },
      onComplete: () => { from.current = amount; el.textContent = formatCurrency(amount, profile); },
    });
    return () => c.stop();
  }, [amount, profile, reduce]);
  return <span ref={ref}>{formatCurrency(amount, profile)}</span>;
}

export function StatCard({
  title,
  value,
  tone = 'neutral',
  sub,
  maskable = false,
  large = false,
  money,
}: {
  large?: boolean;
  money?: Money; // si viene, el valor se anima al cambiar (value queda de respaldo)
  title: string;
  value: string;
  tone?: 'positive' | 'negative' | 'neutral';
  sub?: string;
  maskable?: boolean;
}) {
  const toneClass = tone === 'positive' ? 'text-positive' : tone === 'negative' ? 'text-negative' : 'text-text';
  const [visible, setVisible] = useState(!maskable);
  useEffect(() => { if (localStorage.getItem('showAmounts') === '1') setVisible(true); }, []);

  return (
    <div className={`h-full rounded bg-surface border border-border shadow ${large ? 'flex flex-col justify-center p-6' : 'p-4 sm:p-5'}`}>
      <h3 className="mb-2 flex items-center justify-between text-sm font-semibold text-text-soft">
        {title}
        {maskable && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setVisible((v) => !v);
            }}
            className="text-text-soft hover:text-text"
            title={visible ? 'Ocultar' : 'Mostrar'}
          >
            {visible ? <EyeIcon /> : <EyeOffIcon />}
          </button>
        )}
      </h3>
      <div className={`font-display font-extrabold tracking-tight ${large ? 'text-4xl lg:text-[42px]' : 'text-xl sm:text-2xl'} ${toneClass}`}>{!visible ? '******' : money ? <CountingMoney {...money} /> : value}</div>
      {sub && <div className="mt-2.5 text-sm text-text-soft">{visible ? sub : ''}</div>}
    </div>
  );
}
