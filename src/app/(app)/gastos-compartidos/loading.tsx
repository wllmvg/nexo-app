import { SkPage, SkHeader, SkStats, SkRows } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <SkStats n={2} />
            <SkRows n={6} />
        </SkPage>
    );
}
