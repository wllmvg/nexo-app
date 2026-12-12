import { SkPage, SkHeader, SkStats, SkProgressGrid } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <SkStats n={3} />
            <SkProgressGrid n={4} cols="sm:grid-cols-2" />
        </SkPage>
    );
}
