'use client';

import { usePathname } from 'next/navigation';

// key={pathname} fuerza a React a tratar cada página como un nodo nuevo al
// navegar (los layouts de Next no se remontan solos) - así la animación de
// entrada se repite en cada cambio de página, en un solo lugar para todo el
// área autenticada, sin tocar cada page.tsx.
export function PageTransition({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    return <div key={pathname} className="animate-fade-in-up">{children}</div>;
}
