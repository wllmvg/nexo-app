import { SkPage, SkHeader, SkRows, Sk } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <div className="mb-4 flex flex-wrap gap-2">
                <Sk className="h-10 w-full max-w-xs rounded" />
                <Sk className="h-10 w-28 rounded" />
                <Sk className="h-10 w-28 rounded" />
            </div>
            <SkRows n={10} />
        </SkPage>
    );
}
