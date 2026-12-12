import { useSyncExternalStore } from 'react';

export type ColorMode = 'light' | 'dark';

// El modo (claro/oscuro) es una preferencia de este dispositivo: vive en
// localStorage y como data-mode en <html> (el script inline de layout.tsx lo
// aplica antes del primer paint). Se lee del atributo para que todos los
// botones (barra superior y Configuración) queden sincronizados.
const subscribe = (cb: () => void) => {
  const o = new MutationObserver(cb);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
  return () => o.disconnect();
};

export function useColorMode(): ColorMode | null {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.getAttribute('data-mode') === 'dark' ? 'dark' : 'light'),
    () => null, // en el servidor aún no se sabe
  );
}

// Vuelve a seguir el modo del sistema (se revisa de nuevo al abrir la app).
export function followSystemColorMode() {
  localStorage.removeItem('colorScheme');
  document.documentElement.setAttribute('data-mode', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

// Cambia el modo con un círculo que se abre desde el botón (View Transitions).
// Sin soporte o con "reducir movimiento" cambia al instante.
export function setColorMode(next: ColorMode, origin?: { x: number; y: number }) {
  const apply = () => {
    localStorage.setItem('colorScheme', next);
    document.documentElement.setAttribute('data-mode', next);
  };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-calm')) return apply();

  const x = origin?.x ?? window.innerWidth;
  const y = origin?.y ?? 0;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  document.startViewTransition(apply).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' },
    );
  });
}
