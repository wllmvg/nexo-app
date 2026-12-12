import { SkPage, SkHeader, SkCard, Sk } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <div className="mx-auto max-w-xl space-y-4">
                {['h-12', 'h-24', 'h-12'].map((h, i) => (
                    <SkCard key={i} className="space-y-4 p-5">
                        <Sk className="h-8 w-40" />
                        <Sk className={`w-full ${h}`} />
                        <Sk className="h-11 w-full" />
                    </SkCard>
                ))}
            </div>
        </SkPage>
    );
}
