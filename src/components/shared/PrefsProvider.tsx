'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { parsePrefs, type Prefs } from '@/lib/prefs';
import { categoriesForType } from '@/lib/categories';

const Context = createContext<Prefs>(parsePrefs({}));
export const usePrefs = () => useContext(Context);

// Categorías con lo que la persona creó u ocultó. `keep` mantiene visible la
// que ya tiene un registro que se está editando.
export function useCategories(type: 'gasto' | 'ingreso', keep?: string): Record<string, string[]> {
    const { customCategories, hiddenCategories } = usePrefs();
    const all: Record<string, string[]> = { ...categoriesForType(type) };
    for (const c of customCategories) if (c.type === type) all[c.name] = c.subs?.length ? c.subs : ['General'];
    for (const name of hiddenCategories) if (name !== keep) delete all[name];
    if (keep && !all[keep]) all[keep] = ['General'];
    return all;
}

export function PrefsProvider({ prefs, children }: { prefs: Prefs; children: ReactNode }) {
    const [calm, setCalm] = useState(false);
    useEffect(() => {
        const read = () => setCalm(document.documentElement.hasAttribute('data-calm'));
        read();
        const observer = new MutationObserver(read);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-calm'] });
        return () => observer.disconnect();
    }, []);
    return (
        <Context.Provider value={prefs}>
            <MotionConfig reducedMotion={calm ? 'always' : 'user'}>{children}</MotionConfig>
        </Context.Provider>
    );
}
