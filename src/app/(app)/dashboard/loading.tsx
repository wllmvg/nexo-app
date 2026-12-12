import { SkPage, SkHeader, SkStats, SkChart, SkRows } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <SkStats n={4} />
            <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <SkChart className="h-48" />
                <SkChart className="h-48" />
            </div>
            <SkRows n={4} />
        </SkPage>
    );
}
