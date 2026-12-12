import { SkPage, SkHeader, SkCard, Sk } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader button={false} />
            <div className="space-y-4">
                {[0, 1, 2, 3].map((i) => (
                    <SkCard key={i} className="space-y-3">
                        <Sk className="h-5 w-40" />
                        <Sk className="h-4 w-3/4" />
                        <Sk className="h-10 w-full max-w-sm rounded" />
                    </SkCard>
                ))}
            </div>
        </SkPage>
    );
}
