'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { visibleNavGroups } from './Sidebar';
import { HomeIcon, LayoutGridIcon } from '@/components/icons';

// Una pestaña por GRUPO (no por página) - Inicio navega directo; los de varios
// ítems (Dinero, Ahorro, Pareja) abren una hoja inferior con sus páginas. Los
// grupos marcados `more` (Análisis, Configuración) se juntan en la pestaña
// "Más". "Pareja" desaparece por completo si `linked` es false (ver Sidebar.tsx).
export function MobileNav({ linked }: { linked: boolean }) {
  const pathname = usePathname();
  const [openGroupIdx, setOpenGroupIdx] = useState<number | null>(null);
  const all = visibleNavGroups(linked);
  const moreItems = all.filter((g) => g.more).flatMap((g) => g.items);
  const groups = [...all.filter((g) => !g.more), ...(moreItems.length ? [{ label: 'Más', icon: LayoutGridIcon, items: moreItems }] : [])];

  const activeGroupIdx = groups.findIndex((g) => g.items.some((i) => i.href === pathname));
  const openGroup = openGroupIdx !== null ? groups[openGroupIdx] : null;

  useEffect(() => {
    if (openGroupIdx === null) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenGroupIdx(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [openGroupIdx]);

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-surface px-1 pb-[calc(env(safe-area-inset-bottom,0px)+4px)] pt-1 md:hidden">
        {groups.map((group, idx) => {
          const isActive = idx === activeGroupIdx;
          const single = group.items.length === 1 ? group.items[0] : null;
          const GroupIcon = group.icon ?? single?.icon ?? group.items[0]?.icon ?? HomeIcon;
          const groupLabel = single?.label ?? group.label ?? '';

          if (single) {
            return (
              <Link
                key={single.href}
                href={single.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-1 flex-col items-center gap-0.5 px-1 py-1.5 text-center text-xs font-semibold ${isActive ? 'text-text' : 'text-text-soft'
                  }`}
              >
                <span className={`rounded-full px-3.5 py-0.5 ${isActive ? 'bg-surface-alt text-primary-dark' : ''}`}>
                  <GroupIcon className="h-5 w-5" />
                </span>
                {groupLabel}
              </Link>
            );
          }

          return (
            <button
              key={groupLabel}
              type="button"
              onClick={() => setOpenGroupIdx(idx)}
              aria-haspopup="dialog"
              aria-expanded={openGroupIdx === idx}
              className={`flex flex-1 flex-col items-center gap-0.5 px-1 py-1.5 text-center text-xs font-semibold ${isActive ? 'text-text' : 'text-text-soft'
                }`}
            >
              <span className={`rounded-full px-3.5 py-0.5 ${isActive ? 'bg-surface-alt text-primary-dark' : ''}`}>
                <GroupIcon className="h-5 w-5" />
              </span>
              {groupLabel}
            </button>
          );
        })}
      </nav>

      {openGroup && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/50 md:hidden animate-fade-in"
          onClick={() => setOpenGroupIdx(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={openGroup.label ?? undefined}
            className="w-full rounded-t-lg border-t border-border bg-surface p-2 pb-[calc(env(safe-area-inset-bottom,0px)+10px)] animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-2 mt-1.5 h-1 w-10 rounded-full bg-border" />
            {openGroup.items.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenGroupIdx(null)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-sm px-4 py-3 text-sm font-semibold ${active ? 'bg-surface-alt text-text' : 'text-text-soft'
                    }`}
                >
                  <item.icon className="h-[18px] w-[18px]" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}