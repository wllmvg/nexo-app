'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { PlusIcon, MinusIcon, XIcon, GripIcon } from '@/components/icons';

type Item = { id: string; w: number }; // w = columnas de 12
import { DASHBOARD_KEY } from '@/lib/dashboard-key';
const KEY = DASHBOARD_KEY;
const MIN = 3;
const clamp = (n: number) => Math.min(12, Math.max(MIN, n));

// Inicio personalizable: arrastrar el asa para reordenar, arrastrar el borde
// derecho (o los botones menos/más) para cambiar el ancho, la X para quitar y
// los botones con + para devolver un bloque.
// shortcut: la disposición se guarda en localStorage (por navegador), no en
// la cuenta; pasar a una columna en profiles si se quiere sincronizar.
export function DashboardGrid({
  widgets, titles, defaults,
}: { widgets: Record<string, ReactNode>; titles: Record<string, string>; defaults: Item[] }) {
  const valid = (l: Item[]) => l.filter((i) => i.id in widgets && typeof i.w === 'number').map((i) => ({ ...i, w: clamp(i.w) }));
  const [items, setItems] = useState(() => valid(defaults));
  const [edit, setEdit] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; kind: 'move' | 'size'; left: number } | null>(null);

  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) setItems(valid(JSON.parse(s)));
    } catch { /* guardado dañado: se queda el orden por defecto */ }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (loaded) try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* sin espacio / modo privado */ }
  }, [items, loaded]);

  const setW = (id: string, w: number) => setItems((p) => p.map((i) => (i.id === id ? { ...i, w: clamp(w) } : i)));
  const shift = (id: string, d: number) => setItems((p) => {
    const a = p.findIndex((i) => i.id === id), b = a + d;
    if (a < 0 || b < 0 || b >= p.length) return p;
    const n = [...p];
    n.splice(b, 0, n.splice(a, 1)[0]!);
    return n;
  });

  // Los listeners van en window (no en el asa): al reordenar, React mueve el
  // nodo en el DOM y el navegador suelta el pointer capture, así que el
  // pointerup nunca llegaba y el bloque se quedaba "pegado" hasta otro clic.
  const start = (e: React.PointerEvent<HTMLElement>, id: string, kind: 'move' | 'size') => {
    const card = (e.currentTarget.closest('[data-wid]') as HTMLElement).getBoundingClientRect();
    drag.current = { id, kind, left: card.left };
    if (kind === 'move') setDragId(id);
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      end();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (d.kind === 'size') {
      const colW = (gridRef.current?.clientWidth ?? 1) / 12;
      setW(d.id, Math.round((e.clientX - d.left) / colW));
      return;
    }
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-wid]')?.dataset.wid;
    if (!over || over === d.id) return;
    setItems((p) => {
      const a = p.findIndex((i) => i.id === d.id), b = p.findIndex((i) => i.id === over);
      if (a < 0 || b < 0) return p;
      const n = [...p];
      n.splice(b, 0, n.splice(a, 1)[0]!);
      return n;
    });
  };
  const end = () => { drag.current = null; setDragId(null); };

  const hidden = Object.keys(widgets).filter((id) => !items.some((i) => i.id === id));
  const btn = 'flex h-9 min-w-[36px] items-center justify-center rounded-sm border border-border bg-surface px-2 text-sm font-bold text-text hover:bg-surface-alt';

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-end gap-2">
        {edit && (
          <>
            <button type="button" className={btn} onClick={() => setItems(valid(defaults))}>Restablecer</button>
            {hidden.map((id) => (
              <button key={id} type="button" className={`${btn} text-primary-dark`} onClick={() => setItems((p) => [...p, { id, w: 6 }])}>
                <PlusIcon /> {titles[id] ?? id}
              </button>
            ))}
          </>
        )}
        <button type="button" aria-pressed={edit} onClick={() => setEdit((v) => !v)} className={`${btn} px-4 ${edit ? 'border-primary bg-primary text-surface hover:bg-primary' : ''}`}>
          {edit ? 'Listo' : 'Personalizar'}
        </button>
      </div>

      <MotionConfig reducedMotion="user">
      <div ref={gridRef} className="grid grid-cols-12 gap-4">
        <AnimatePresence initial={false}>
        {items.map(({ id, w }) => (
          <motion.div
            key={id}
            data-wid={id}
            layout="position"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: dragId === id ? 1.03 : 1 }}
            exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 520, damping: 38 }}
            style={{ '--span': w, zIndex: dragId === id ? 20 : undefined } as React.CSSProperties}
            className={`dash-w relative ${edit ? 'rounded outline outline-2 outline-dashed outline-primary' : ''} ${dragId === id ? 'rounded shadow-2xl' : ''}`}
          >
            <div className={`h-full [&>*]:h-full ${edit ? 'pointer-events-none select-none' : ''}`}>{widgets[id]}</div>
            {edit && (
              <>
                <div className="absolute right-2 top-2 z-10 flex gap-1">
                  <button type="button" className={btn} aria-label={`Más angosto: ${titles[id]}`} onClick={() => setW(id, w - 3)}><MinusIcon /></button>
                  <button type="button" className={btn} aria-label={`Más ancho: ${titles[id]}`} onClick={() => setW(id, w + 3)}><PlusIcon /></button>
                  <button type="button" className={`${btn} text-negative`} aria-label={`Quitar: ${titles[id]}`} onClick={() => setItems((p) => p.filter((i) => i.id !== id))}><XIcon /></button>
                </div>
                <button
                  type="button"
                  aria-label={`Mover ${titles[id]} (arrastra o usa las flechas)`}
                  className={`${btn} absolute left-2 top-2 z-10 cursor-grab touch-none active:cursor-grabbing`}
                  onPointerDown={(e) => start(e, id, 'move')}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); shift(id, -1); }
                    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); shift(id, 1); }
                  }}
                ><GripIcon /></button>
                <div
                  role="separator"
                  aria-label={`Ancho de ${titles[id]}`}
                  className="absolute inset-y-6 -right-2 z-10 hidden w-4 cursor-ew-resize touch-none items-center justify-center md:flex"
                  onPointerDown={(e) => start(e, id, 'size')}
                >
                  <span className="h-12 w-1.5 rounded-full bg-primary" />
                </div>
              </>
            )}
          </motion.div>
        ))}
        </AnimatePresence>
      </div>
      </MotionConfig>
      {items.length === 0 && <p className="py-10 text-center text-text-soft">No hay bloques. Pulsa Personalizar y agrega los que quieras.</p>}
    </div>
  );
}
