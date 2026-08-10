import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getCreditCards } from '@/lib/data/cards';
import { CardsClient } from '@/components/cards/CardsClient';

export default async function TarjetasPage() {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const cards = await getCreditCards(profile.id);

    return <CardsClient cards={cards} profile={profile} />;
}