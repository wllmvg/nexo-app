'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentType } from 'react';
import {
  HomeIcon, ArrowLeftRightIcon, LandmarkIcon, CreditCardIcon, TargetIcon, PiggyBankIcon,
  RepeatIcon, CoinsIcon, FlagIcon, UsersIcon, BarChartIcon, TrendingUpIcon, SettingsIcon,
  EmojiOrIcon, AVATAR_ICON_MAP,
} from '@/components/icons';

export type NavItem = { href: string; label: string; icon: ComponentType<{ className?: string }> };
export type NavGroup = { label: string | null; items: NavItem[] };

// Misma agrupación que NAV_GROUPS en el prototipo original — "Pagos
// recurrentes" vive DENTRO de la página de Deudas (como pestaña), no aquí
// como ítem aparte, igual que se decidió en el prototipo.
// Se exporta para que MobileNav.tsx reutilice la misma lista — nunca dos
// fuentes de verdad para la navegación.
export const NAV_GROUPS: NavGroup[] = [
  { label: null, items: [{ href: '/dashboard', label: 'Inicio', icon: HomeIcon }] },
  {
    label: 'Dinero',
    items: [
      { href: '/transacciones', label: 'Transacciones', icon: ArrowLeftRightIcon },
      { href: '/cuentas', label: 'Cuentas', icon: LandmarkIcon },
      { href: '/tarjetas', label: 'Tarjetas', icon: CreditCardIcon },
    ],
  },
  {
    label: 'Planificación',
    items: [
      { href: '/presupuestos', label: 'Presupuestos', icon: TargetIcon },
      { href: '/ahorro', label: 'Ahorro', icon: PiggyBankIcon },
      { href: '/deudas', label: 'Pagos recurrentes', icon: RepeatIcon },
      { href: '/prestamos', label: 'Me deben', icon: CoinsIcon },
    ],
  },
  {
    label: 'Pareja',
    items: [
      { href: '/metas', label: 'Metas', icon: FlagIcon },
      { href: '/gastos-compartidos', label: 'Gastos compartidos', icon: UsersIcon },
    ],
  },
  {
    label: 'Análisis',
    items: [
      { href: '/reportes', label: 'Reportes', icon: BarChartIcon },
      { href: '/tendencias', label: 'Tendencias', icon: TrendingUpIcon },
    ],
  },
  { label: null, items: [{ href: '/configuracion', label: 'Configuración', icon: SettingsIcon }] },
];

// Igual criterio que LINKED_ONLY_VIEWS en el prototipo: Metas y Gastos
// compartidos son información de pareja — si nadie se ha unido todavía a tu
// hogar, no tiene sentido mostrarlas en el menú. Las páginas en sí siguen
// funcionando si se entra por URL directa (Metas funciona sola, para poder
// empezar a ahorrar antes de que la pareja se una) — esto solo afecta si
// aparecen o no en la navegación.
const LINKED_ONLY_HREFS = ['/metas', '/gastos-compartidos'];

export function visibleNavGroups(linked: boolean): NavGroup[] {
  return NAV_GROUPS.map((g) => ({
    label: g.label,
    items: g.items.filter((it) => linked || !LINKED_ONLY_HREFS.includes(it.href)),
  })).filter((g) => g.items.length > 0);
}

export function Sidebar({ appName, mark, linked }: { appName: string; mark: string; linked: boolean }) {
  const pathname = usePathname();
  const groups = visibleNavGroups(linked);

  return (
    <aside className="hidden w-[230px] shrink-0 flex-col gap-1 overflow-y-auto border-r border-border bg-surface p-4 md:flex">
      <div className="mb-6 flex items-center gap-2.5 px-2 font-display text-lg font-semibold">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-surface">
          <EmojiOrIcon value={mark} map={AVATAR_ICON_MAP} className="h-4 w-4" />
        </span>
        <span>{appName}</span>
      </div>

      {groups.map((group, i) => (
        <div key={i}>
          {group.label && (
            <div className="px-3 pb-1.5 pt-3.5 text-xs font-semibold uppercase tracking-wide text-text-soft">
              {group.label}
            </div>
          )}
          {group.items.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] items-center gap-3 rounded-sm px-3 text-[15px] ${active ? 'bg-surface-alt font-bold text-primary-dark' : 'font-medium text-text-soft hover:text-text'
                  }`}
              >
                <item.icon className="h-[18px] w-[18px] shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </aside>
  );
}