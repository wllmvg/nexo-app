import type { CSSProperties } from 'react';
import type { Profile, Theme } from '@/lib/database.types';

// Muestras representativas de cada tema, para el selector de Configuración
// - los valores reales viven en globals.css como CSS vars por [data-theme].
// El modo oscuro de cada tema (automático, según prefers-color-scheme) vive
// también en globals.css - acá solo van los swatches de modo claro/base.
export const THEMES: { id: Theme; label: string; swatches: string[] }[] = [
    { id: 'claridad', label: 'Claridad', swatches: ['#3b5bdb', '#0f7b55', '#f6f7fb'] },
    { id: 'sylveon', label: 'Sylveon', swatches: ['#c93282', '#8b9ef0', '#fff0f8'] },
    { id: 'minimal', label: 'Minimalista', swatches: ['#d8d0bd', '#7c93a8', '#0a0a0a'] },
    { id: 'together', label: 'Nosotros', swatches: ['#caa25d', '#7c9cbf', '#2f1c2a'] },
    { id: 'spider', label: 'Arácnido', swatches: ['#e8434b', '#3d5ee0', '#0c0f1a'] },
    { id: 'kitty', label: 'Kitty', swatches: ['#c93256', '#ffc93c', '#fff5f7'] },
    { id: 'lavanda', label: 'Lavanda', swatches: ['#7859d5', '#f0abfc', '#f7f4ff'] },
    { id: 'bloom', label: 'Bloom', swatches: ['#cc334e', '#ffb677', '#fff3f0'] },
    { id: 'aurora', label: 'Aurora', swatches: ['#207e72', '#f472b6', '#eefdfb'] },
    { id: 'nocturno', label: 'Nocturno', swatches: ['#6d8cff', '#7fd8d1', '#161c2c'] },
    { id: 'carbono', label: 'Carbono', swatches: ['#ff8a3d', '#4fa8e0', '#17181a'] },
    { id: 'oceano', label: 'Océano', swatches: ['#29b6d8', '#f0708a', '#0e2233'] },
];

// Oscurece un color hex un porcentaje fijo - usado para derivar --primary-dark
// del color personalizado del tema "Minimalista" sin pedirle dos colores a la
// persona.
function darken(hex: string, amount: number): string {
    const n = parseInt(hex.replace('#', ''), 16);
    const channel = (shift: number) => Math.max(0, Math.round(((n >> shift) & 0xff) * (1 - amount)));
    return `#${[16, 8, 0].map((s) => channel(s).toString(16).padStart(2, '0')).join('')}`;
}

// El color personalizado del tema "Minimalista" se guarda en
// profile.custom_primary pero no es parte de ningún [data-theme] fijo en
// globals.css - se aplica acá como inline style que pisa las CSS vars del
// tema, directo en el div raíz (ver (app)/layout.tsx).
export function themeStyleVars(profile: Pick<Profile, 'theme' | 'custom_primary'>): CSSProperties | undefined {
    if (!profile.custom_primary) return undefined;
    return {
        '--primary': profile.custom_primary,
        '--primary-dark': darken(profile.custom_primary, 0.15),
    } as CSSProperties;
}
