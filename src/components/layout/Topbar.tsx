'use client';

import { useState } from 'react';
import { logOut } from '@/lib/actions/auth';
import { BellIcon, XIcon, AlertTriangleIcon, AlertCircleIcon, EmojiOrIcon, AVATAR_ICON_MAP } from '@/components/icons';
import type { Notification } from '@/lib/data/notifications';
import { ColorModeButton } from './ColorModeButton';

const NOTIF_ICONS = { alert: AlertTriangleIcon, warning: AlertCircleIcon, bell: BellIcon };

export function Topbar({
  name,
  mark,
  notifications,
}: {
  name: string;
  mark: string;
  notifications: Notification[];
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  // Descartar es solo de esta sesión (en memoria) — no se guarda en la base
  // de datos, así que si recargas la página vuelven a aparecer. Es una
  // limitación consciente, no un bug: guardarlo de verdad necesitaría una
  // tabla nueva de "notificaciones descartadas" que no existe todavía.
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const visible = notifications.filter((n) => !dismissed.has(n.id));

  function dismiss(id: string) {
    setDismissed((prev) => new Set(prev).add(id));
  }

  function closeAll() {
    setProfileOpen(false);
    setNotifOpen(false);
  }

  return (
    <div className="mb-4 flex items-center justify-end gap-2.5">
      <ColorModeButton />

      {/* Campana de notificaciones */}
      <div className="relative z-50">
        <button
          onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}
          aria-label={visible.length > 0 ? `Notificaciones (${visible.length})` : 'Notificaciones'}
          aria-expanded={notifOpen}
          className="relative flex h-[38px] w-[38px] items-center justify-center rounded-full border border-border bg-surface text-base"
        >
          <BellIcon className="h-[18px] w-[18px]" />
          {visible.length > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-negative px-1 text-[11px] font-bold text-surface">
              {visible.length}
            </span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-72 max-w-[88vw] rounded-sm border border-border bg-surface shadow max-h-[70vh] overflow-y-auto animate-scale-in origin-top-right">
            <div className="border-b border-border px-4 py-3 text-xs font-semibold uppercase tracking-wide text-text-soft">
              Notificaciones
            </div>
            {visible.length === 0 ? (
              <p className="p-4 text-center text-sm text-text-soft">Todo al día — nada pendiente.</p>
            ) : (
              visible.map((n) => {
                const NotifIcon = NOTIF_ICONS[n.icon];
                return (
                  <div key={n.id} className="flex items-start gap-2.5 border-b border-border px-4 py-3 last:border-b-0">
                    <NotifIcon className={`h-[18px] w-[18px] shrink-0 ${n.level === 'alert' ? 'text-negative' : 'text-warning'}`} />
                    <span className="flex-1 text-[13px] leading-snug">{n.text}</span>
                    <button
                      onClick={() => dismiss(n.id)}
                      className="shrink-0 rounded-sm p-1.5 -m-1 text-text-soft hover:text-text"
                      title="Descartar"
                      aria-label="Descartar notificación"
                    >
                      <XIcon />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Menú de perfil */}
      <div className="relative z-50">
        <button
          onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
          aria-expanded={profileOpen}
          className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3.5"
        >
          <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-primary text-[13px] text-surface">
            <EmojiOrIcon value={mark} map={AVATAR_ICON_MAP} className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold">{name}</span>
        </button>

        {profileOpen && (
          <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-52 max-w-[88vw] rounded-sm border border-border bg-surface p-2 shadow animate-scale-in origin-top-right">
            <form action={logOut}>
              <button
                type="submit"
                className="w-full rounded-sm px-3 py-2.5 text-left text-sm font-semibold hover:bg-surface-alt"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Backdrop invisible para cerrar ambos paneles al hacer clic afuera */}
      {(profileOpen || notifOpen) && (
        <div className="fixed inset-0 z-40" onClick={closeAll} />
      )}
    </div>
  );
}