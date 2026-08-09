import type { Theme } from '@/lib/database.types';

// Muestras representativas de cada tema, para el selector de Configuración
// — los valores reales viven en globals.css como CSS vars por [data-theme].
export const THEMES: { id: Theme; label: string; swatches: string[] }[] = [
    { id: 'sylveon', label: 'Sylveon', swatches: ['#ef93c4', '#8b9ef0', '#fff0f8'] },
    { id: 'minimal', label: 'Minimalista', swatches: ['#d8d0bd', '#7c93a8', '#0a0a0a'] },
    { id: 'together', label: 'Nosotros', swatches: ['#caa25d', '#7c9cbf', '#2f1c2a'] },
    { id: 'spider', label: 'Arácnido', swatches: ['#e8434b', '#3d5ee0', '#0c0f1a'] },
    { id: 'kitty', label: 'Kitty', swatches: ['#ff6f91', '#ffc93c', '#fff5f7'] },
];