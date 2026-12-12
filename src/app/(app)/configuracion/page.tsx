import { getCurrentUserAndProfile, getPartnerProfile, getHouseholdLinked, getInviteCode } from '@/lib/data/profile';
import { ThemeSection } from '@/components/settings/ThemeSection';
import { ProfileInfoSection } from '@/components/settings/ProfileInfoSection';
import { LinkSection } from '@/components/settings/LinkSection';
import { CurrencySection } from '@/components/settings/CurrencySection';
import { GoogleCalendarSection } from '@/components/settings/GoogleCalendarSection';
import { AlexaSection } from '@/components/settings/AlexaSection';
import { SettingsShell } from '@/components/settings/SettingsShell';
import { AccountSection } from '@/components/settings/AccountSection';
import { TextSizeSection, PrivacySection } from '@/components/settings/DeviceSection';
import { ExportSection, HelpSection } from '@/components/settings/DataSection';
import pkg from '../../../../package.json';
import { SmartSplitInfoCard } from '@/components/settings/SmartSplitInfoCard';
import { DangerZoneSection } from '@/components/settings/DangerZoneSection';

export default async function ConfiguracionPage() {
    const { user, profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const [partner, linked, inviteCode] = await Promise.all([
        getPartnerProfile(profile.household_id, profile.id),
        getHouseholdLinked(profile.household_id),
        getInviteCode(profile.household_id),
    ]);

    const header = (
        <div className="rounded border border-border bg-surface p-4 shadow">
            <div className="font-semibold">{profile.name}</div>
            <div className="break-all text-xs text-text-soft">{user?.email}</div>
        </div>
    );

    return (
        <div>
            <h1 className="mb-6 font-display text-2xl font-semibold">Configuración</h1>
            <SettingsShell
                header={header}
                sections={[
                    { title: 'Cuenta', desc: 'Tu perfil y tu acceso', content: <><ProfileInfoSection profile={profile} /><AccountSection email={user?.email ?? ''} /></> },
                    { title: 'Apariencia', desc: 'Tema, letra y pantalla de inicio', content: <><ThemeSection profile={profile} /><TextSizeSection /></> },
                    { title: 'Dinero y formato', desc: 'Moneda y decimales', content: <CurrencySection profile={profile} /> },
                    { title: 'Privacidad', desc: 'Quién ve tus montos', content: <PrivacySection /> },
                    { title: 'Pareja', desc: 'Vínculo y gastos compartidos', content: <><LinkSection linked={linked} partnerName={partner?.name ?? null} inviteCode={inviteCode} /><SmartSplitInfoCard /></> },
                    { title: 'Conexiones', desc: 'Google Calendar y Alexa', content: <><GoogleCalendarSection connected={!!profile.google_refresh_token} /><AlexaSection connected={!!profile.alexa_token_hash} /></> },
                    { title: 'Mis datos', desc: 'Descargar o borrar', content: <><ExportSection /><DangerZoneSection /></> },
                    { title: 'Ayuda', desc: 'Guía y versión', content: <HelpSection version={pkg.version} /> },
                ]}
            />
        </div>
    );
}
