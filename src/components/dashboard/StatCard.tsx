'use client';

import { useState } from 'react';
import { EyeIcon, EyeOffIcon } from '@/components/icons';

export function StatCard({
  title,
  value,
  tone = 'neutral',
  sub,
  maskable = false,
  large = false,
}: {
  large?: boolean;
  title: string;
  value: string;
  tone?: 'positive' | 'negative' | 'neutral';
  sub?: string;
  maskable?: boolean;
}) {
  const toneClass = tone === 'positive' ? 'text-positive' : tone === 'negative' ? 'text-negative' : 'text-text';
  const [visible, setVisible] = useState(!maskable);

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
      <div className={`font-display font-extrabold tracking-tight ${large ? 'text-4xl lg:text-[42px]' : 'text-xl sm:text-2xl'} ${toneClass}`}>{visible ? value : '******'}</div>
      {sub && <div className="mt-2.5 text-sm text-text-soft">{visible ? sub : ''}</div>}
    </div>
  );
}
