'use client';

import { useState } from 'react';
import { EyeIcon, EyeOffIcon } from '@/components/icons';

export function StatCard({
  title,
  value,
  tone = 'neutral',
  sub,
  maskable = false,
}: {
  title: string;
  value: string;
  tone?: 'positive' | 'negative' | 'neutral';
  sub?: string;
  maskable?: boolean;
}) {
  const toneClass = tone === 'positive' ? 'text-positive' : tone === 'negative' ? 'text-negative' : 'text-text';
  const [visible, setVisible] = useState(!maskable);

  return (
    <div className="rounded bg-surface border border-border p-5 shadow">
      <h3 className="mb-3 flex items-center justify-between text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">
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
      <div className={`font-mono text-2xl font-bold ${toneClass}`}>{visible ? value : '******'}</div>
      {sub && <div className="mt-2.5 text-[13px] text-text-soft">{visible ? sub : ''}</div>}
    </div>
  );
}
