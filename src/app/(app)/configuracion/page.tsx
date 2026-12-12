import { cookies } from 'next/headers';
import { getCurrentUserAndProfile, getPartnerProfile, getHouseholdLinked, getInviteCode } from '@/lib/data/profile';
import { getAccounts } from '@/lib/data/accounts';
import { SettingsClient } from '@/components/settings/SettingsClient';
import pkg from '../../../../package.json';

export default async function ConfiguracionPage() {
    const { user, profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const [partner, linked, inviteCode, accounts] = await Promise.all([
        getPartnerProfile(profile.household_id, profile.id),
        getHouseholdLinked(profile.household_id),
        getInviteCode(profile.household_id),
        getAccounts(profile.id),
    ]);
    const { name, mark, app_name, theme, custom_primary, currency_symbol, currency_decimals } = profile;

    return (
        <SettingsClient
            profile={{ name, mark, app_name, theme, custom_primary, currency_symbol, currency_decimals }}
            email={user?.email ?? ''}
            linked={linked}
            partnerName={partner?.name ?? null}
            inviteCode={inviteCode}
            accounts={accounts.map((a) => ({ id: a.id, name: a.name }))}
            googleConnected={!!profile.google_refresh_token}
            alexaConnected={!!profile.alexa_token_hash}
            startPage={cookies().get('startPage')?.value ?? '/dashboard'}
            emailReady={!!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM && process.env.CRON_SECRET && process.env.SUPABASE_SERVICE_ROLE_KEY)}
            version={pkg.version}
        />
    );
}
