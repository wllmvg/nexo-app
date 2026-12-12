import { SkPage, SkHeader, SkProgressGrid } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <SkProgressGrid n={3} cols="md:grid-cols-2 xl:grid-cols-3" />
        </SkPage>
    );
}
