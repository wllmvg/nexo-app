import { SkPage, SkHeader, SkStats, SkChart } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <SkStats n={4} />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <SkChart />
                <SkChart />
            </div>
        </SkPage>
    );
}
