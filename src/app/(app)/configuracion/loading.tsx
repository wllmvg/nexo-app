import { SkPage, SkHeader, SkCard, Sk, SkRows } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader button={false} />
            <div className="lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start lg:gap-5">
                <SkRows n={8} />
                <div className="hidden space-y-4 lg:block">
                    {[0, 1].map((i) => (
                        <SkCard key={i} className="space-y-3 p-5">
                            <Sk className="h-5 w-40" />
                            <Sk className="h-10 w-full max-w-sm" />
                            <Sk className="h-10 w-full max-w-sm" />
                        </SkCard>
                    ))}
                </div>
            </div>
        </SkPage>
    );
}
