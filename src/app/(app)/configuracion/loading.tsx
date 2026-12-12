import { SkPage, SkHeader, SkCard, Sk, SkRows } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader button={false} />
            <SkCard className="flex items-center gap-3.5 p-[18px] lg:hidden">
                <Sk className="h-14 w-14 rounded-full" />
                <Sk className="h-10 flex-1" />
            </SkCard>
            <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-[18px]">
                <SkRows n={9} />
                <SkCard className="hidden space-y-4 p-[18px] lg:block">
                    <Sk className="h-6 w-40" />
                    {[0, 1, 2, 3, 4].map((i) => (
                        <Sk key={i} className="h-11 w-full" />
                    ))}
                </SkCard>
            </div>
        </SkPage>
    );
}
