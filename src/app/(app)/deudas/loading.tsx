import { SkPage, SkHeader, SkTabs, SkRows, SkCard, Sk } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <SkTabs />
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(280px,360px)_1fr]">
                <SkCard className="space-y-3">
                    <Sk className="h-5 w-32" />
                    <Sk className="h-60 w-full" />
                </SkCard>
                <SkRows n={3} />
            </div>
        </SkPage>
    );
}
