import { getCurrentUserAndProfile, getPartnerProfile, getHouseholdLinked, getInviteCode } from '@/lib/data/profile';
import { ThemeSection } from '@/components/settings/ThemeSection';
import { ProfileInfoSection } from '@/components/settings/ProfileInfoSection';
import { LinkSection } from '@/components/settings/LinkSection';
import { CurrencySection } from '@/components/settings/CurrencySection';
import { GoogleCalendarSection } from '@/components/settings/GoogleCalendarSection';
import { AlexaSection } from '@/components/settings/AlexaSection';
import { SmartSplitInfoCard } from '@/components/settings/SmartSplitInfoCard';
import { DangerZoneSection } from '@/components/settings/DangerZoneSection';

export default async function ConfiguracionPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const [partner, linked, inviteCode] = await Promise.all([
        getPartnerProfile(profile.household_id, profile.id),
        getHouseholdLinked(profile.household_id),
        getInviteCode(profile.household_id),
    ]);

    return (
        <div>
            <div className="mb-6">
                <h1 className="font-display text-2xl font-semibold">Configuración</h1>
                <p className="text-sm text-text-soft">Personaliza tu perfil, tema y moneda</p>
            </div>
            <div className="flex flex-col gap-5">
                <ThemeSection profile={profile} />
                <ProfileInfoSection profile={profile} />
                <LinkSection linked={linked} partnerName={partner?.name ?? null} inviteCode={inviteCode} />
                <CurrencySection profile={profile} />
                <GoogleCalendarSection connected={!!profile.google_refresh_token} />
                <AlexaSection connected={!!profile.alexa_token_hash} />
                <SmartSplitInfoCard />
                <DangerZoneSection />
            </div>
        </div>
    );
}