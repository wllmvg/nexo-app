import { SkPage, SkHeader, SkCard, Sk } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader button={false} />
            <div className="mx-auto max-w-3xl space-y-4">
                {[0, 1, 2].map((i) => (
                    <SkCard key={i} className="space-y-3 p-[18px]">
                        <Sk className="h-6 w-48" />
                        <Sk className="h-10 w-full" />
                        <Sk className="h-10 w-full" />
                    </SkCard>
                ))}
            </div>
        </SkPage>
    );
}
