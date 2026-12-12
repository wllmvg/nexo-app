import { SkPage, SkHeader, SkChart, SkCard, Sk } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <div className="mx-auto max-w-2xl space-y-4">
                <SkHeader button={false} />
                <SkChart className="h-28" />
                <SkCard className="space-y-3 p-5">
                    <Sk className="h-5 w-44" />
                    <Sk className="h-10 w-52" />
                </SkCard>
                <SkChart className="h-64" />
            </div>
        </SkPage>
    );
}
