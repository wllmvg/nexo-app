import { getCurrentUserAndProfile, getPartnerProfile } from '@/lib/data/profile';
import { getGoalsWithContributions } from '@/lib/data/goals';
import { GoalsClient } from '@/components/goals/GoalsClient';

export default async function MetasPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const [goals, partner] = await Promise.all([
        getGoalsWithContributions(profile.household_id),
        getPartnerProfile(profile.household_id, profile.id),
    ]);

    return <GoalsClient goals={goals} profile={profile} partnerName={partner?.name ?? null} />;
}