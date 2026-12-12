'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import type { ComponentType } from 'react';
import {
  HomeIcon, ArrowLeftRightIcon, LandmarkIcon, CreditCardIcon, TargetIcon, PiggyBankIcon,
  RepeatIcon, CoinsIcon, FlagIcon, UsersIcon, BarChartIcon, TrendingUpIcon, SettingsIcon,
  EmojiOrIcon, AVATAR_ICON_MAP, ChevronLeftIcon, HeartIcon,
} from '@/components/icons';

export type NavItem = { href: string; label: string; icon: ComponentType<{ className?: string }> };
// icon: icono de la pestaña en móvil; more: el grupo va dentro de "Más" en la
// barra inferior móvil (en el menú lateral de PC se ve igual que los demás).
export type NavGroup = { label: string | null; items: NavItem[]; icon?: ComponentType<{ className?: string }>; more?: boolean };

// Se exporta para que MobileNav.tsx reutilice la misma lista - nunca dos
// fuentes de verdad para la navegación. "Deudas" (/deudas) incluye las deudas
// y los pagos recurrentes como pestañas; "Préstamos" es lo que prestaste.
export const NAV_GROUPS: NavGroup[] = [
  { label: null, items: [{ href: '/dashboard', label: 'Inicio', icon: HomeIcon }] },
  {
    label: 'Dinero',
    icon: LandmarkIcon,
    items: [
      { href: '/transacciones', label: 'Transacciones', icon: ArrowLeftRightIcon },
      { href: '/cuentas', label: 'Cuentas', icon: LandmarkIcon },
      { href: '/tarjetas', label: 'Tarjetas', icon: CreditCardIcon },
      { href: '/deudas', label: 'Deudas', icon: RepeatIcon },
      { href: '/prestamos', label: 'Préstamos', icon: CoinsIcon },
    ],
  },
  {
    label: 'Ahorro',
    icon: PiggyBankIcon,
    items: [
      { href: '/presupuestos', label: 'Presupuestos', icon: TargetIcon },
      { href: '/ahorro', label: 'Ahorro', icon: PiggyBankIcon },
    ],
  },
  {
    label: 'Pareja',
    icon: HeartIcon,
    items: [
      { href: '/metas', label: 'Metas', icon: FlagIcon },
      { href: '/gastos-compartidos', label: 'Gastos compartidos', icon: UsersIcon },
    ],
  },
  {
    label: 'Análisis',
    more: true,
    items: [
      { href: '/reportes', label: 'Reportes', icon: BarChartIcon },
      { href: '/tendencias', label: 'Tendencias', icon: TrendingUpIcon },
    ],
  },
  { label: null, more: true, items: [{ href: '/configuracion', label: 'Configuración', icon: SettingsIcon }] },
];

// Igual criterio que LINKED_ONLY_VIEWS en el prototipo: Metas y Gastos
// compartidos son información de pareja - si nadie se ha unido todavía a tu
// hogar, no tiene sentido mostrarlas en el menú. Las páginas en sí siguen
// funcionando si se entra por URL directa (Metas funciona sola, para poder
// empezar a ahorrar antes de que la pareja se una) - esto solo afecta si
// aparecen o no en la navegación.
const LINKED_ONLY_HREFS = ['/metas', '/gastos-compartidos'];

export function visibleNavGroups(linked: boolean): NavGroup[] {
  return NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((it) => linked || !LINKED_ONLY_HREFS.includes(it.href)),
  })).filter((g) => g.items.length > 0);
}

const COLLAPSE_KEY = 'nexo.sidebar.collapsed';
const SPRING = { type: 'spring', stiffness: 420, damping: 38 } as const;

export function Sidebar({ appName, mark, linked }: { appName: string; mark: string; linked: boolean }) {
  const pathname = usePathname();
  const groups = visibleNavGroups(linked);
  // shortcut: el estado vive en localStorage (por dispositivo), no en la cuenta;
  // quien lo dejó retraído ve un instante el menú abierto al recargar.
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    if (localStorage.getItem(COLLAPSE_KEY) === '1') setCollapsed(true);
  }, []);
  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
  }
  const fade = { opacity: collapsed ? 0 : 1, width: collapsed ? 0 : 'auto' };

  return (
    <MotionConfig reducedMotion="user">
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 232 }}
        transition={SPRING}
        className="hidden shrink-0 flex-col gap-1 overflow-y-auto overflow-x-hidden border-r border-border bg-surface p-4 md:flex"
      >
        <div className={`mb-4 flex items-center gap-2.5 px-1 font-display text-lg font-semibold ${collapsed ? 'flex-col' : 'justify-between'}`}>
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-surface">
              <EmojiOrIcon value={mark} map={AVATAR_ICON_MAP} className="h-4 w-4" />
            </span>
            <motion.span initial={false} animate={fade} transition={SPRING} className="overflow-hidden whitespace-nowrap">{appName}</motion.span>
          </span>
          <button
            type="button"
            onClick={toggle}
            aria-label={collapsed ? 'Expandir menú' : 'Retraer menú'}
            aria-expanded={!collapsed}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-text-soft hover:bg-surface-alt hover:text-text"
          >
            <motion.span initial={false} animate={{ rotate: collapsed ? 180 : 0 }} transition={SPRING} className="flex">
              <ChevronLeftIcon className="h-[18px] w-[18px]" />
            </motion.span>
          </button>
        </div>

        {groups.map((group, i) => (
          <div key={i} className={collapsed && i > 0 ? 'mt-1 border-t border-border pt-1' : ''}>
            {group.label && (
              <motion.div
                initial={false}
                animate={{ opacity: collapsed ? 0 : 1, height: collapsed ? 0 : 'auto' }}
                transition={SPRING}
                className="overflow-hidden whitespace-nowrap px-3 text-xs font-semibold uppercase tracking-wide text-text-soft"
              >
                <div className="pb-1.5 pt-3.5">{group.label}</div>
              </motion.div>
            )}
            {group.items.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center rounded-sm px-3 text-[15px] ${active ? 'bg-surface-alt font-bold text-primary-dark' : 'font-medium text-text-soft hover:text-text'
                    }`}
                >
                  <item.icon className="h-[18px] w-[18px] shrink-0" />
                  <motion.span initial={false} animate={fade} transition={SPRING} className="overflow-hidden whitespace-nowrap">
                    <span className="ml-3 block">{item.label}</span>
                  </motion.span>
                </Link>
              );
            })}
          </div>
        ))}
      </motion.aside>
    </MotionConfig>
  );
}
