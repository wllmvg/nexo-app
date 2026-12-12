import { SkPage, SkHeader, SkProgressGrid } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <SkProgressGrid n={4} cols="sm:grid-cols-2" />
        </SkPage>
    );
}
