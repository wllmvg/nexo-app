'use client';

import { AnimatePresence, motion } from 'motion/react';
import { SunIcon, MoonIcon } from '@/components/icons';
import { setColorMode, useColorMode } from '@/lib/color-mode';

// Botón redondo de la barra superior: el sol y la luna se cruzan girando y la
// pantalla cambia de modo con un círculo que crece desde el botón.
export function ColorModeButton() {
  const mode = useColorMode();
  if (!mode) return <span className="h-[38px] w-[38px]" />;
  const dark = mode === 'dark';

  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setColorMode(dark ? 'light' : 'dark', { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={dark ? 'Modo claro' : 'Modo oscuro'}
      className="flex h-[38px] w-[38px] items-center justify-center overflow-hidden rounded-full border border-border bg-surface"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={mode}
          initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="flex"
        >
          {dark ? <MoonIcon className="h-[18px] w-[18px]" /> : <SunIcon className="h-[18px] w-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
