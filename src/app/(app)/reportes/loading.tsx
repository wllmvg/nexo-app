import { SkPage, SkHeader, SkChart, Sk } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <Sk className="mb-4 h-28 w-full rounded-[20px]" />
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
                <SkChart className="h-96" />
                <div className="space-y-4">
                    <SkChart className="h-20" />
                    <SkChart className="h-24" />
                </div>
            </div>
        </SkPage>
    );
}
