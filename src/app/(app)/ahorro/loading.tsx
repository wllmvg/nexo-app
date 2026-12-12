import { SkPage, SkHeader, SkEnvelopes, SkChart, Sk } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <Sk className="mb-5 h-32 w-full rounded-[20px]" />
            <SkEnvelopes n={3} />
            <div className="mt-5">
                <SkChart className="h-36" />
            </div>
        </SkPage>
    );
}
