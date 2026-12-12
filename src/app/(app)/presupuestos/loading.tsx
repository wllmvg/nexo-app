import { SkPage, SkHeader, SkProgressGrid } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <SkProgressGrid n={6} />
        </SkPage>
    );
}
