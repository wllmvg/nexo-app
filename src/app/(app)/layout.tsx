import { redirect } from 'next/navigation';
import { getCurrentUserAndProfile, getHouseholdLinked } from '@/lib/data/profile';
import { getAccounts } from '@/lib/data/accounts';
import { getNotifications } from '@/lib/data/notifications';
import { getEnvelopes } from '@/lib/data/envelopes';
import { PrefsProvider } from '@/components/shared/PrefsProvider';
import { PinLock } from '@/components/layout/PinLock';
import { parsePrefs } from '@/lib/prefs';
import { themeStyleVars } from '@/lib/themes';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { MobileNav } from '@/components/layout/MobileNav';
import { GlobalAddButton } from '@/components/layout/GlobalAddButton';
import { PageTransition } from '@/components/layout/PageTransition';
import { RealtimeRefresh } from '@/components/layout/RealtimeRefresh';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getCurrentUserAndProfile();

  // El middleware ya protege las rutas, pero por si acaso (ej. el perfil
  // falló al crearse durante el signup) redirigimos igual en vez de romper.
  if (!user) redirect('/login');
  if (!profile) redirect('/login?error=perfil-incompleto');

  const [accounts, notifications, linked, envelopes] = await Promise.all([
    getAccounts(profile.id),
    getNotifications(profile),
    getHouseholdLinked(profile.household_id),
    getEnvelopes(profile.id),
  ]);

  return (
    <PrefsProvider prefs={parsePrefs(profile.prefs)}>
    <div data-theme={profile.theme} style={themeStyleVars(profile)}>
    <PinLock />
    <div data-app className="flex min-h-screen">
      <Sidebar appName={profile.app_name} mark={profile.mark} linked={linked} />
      <main className="flex-1 min-w-0 px-4 pb-24 pt-7 md:px-8 md:pb-8">
        <Topbar name={profile.name} mark={profile.mark} notifications={notifications} />
        <PageTransition>{children}</PageTransition>
      </main>
      <MobileNav linked={linked} />
      <GlobalAddButton accounts={accounts} envelopes={envelopes} />
      <RealtimeRefresh />
    </div>
    </div>
    </PrefsProvider>
  );
}