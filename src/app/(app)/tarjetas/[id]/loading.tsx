import { SkPage, SkRows, Sk } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <div className="max-w-3xl space-y-4">
                <Sk className="h-4 w-32" />
                <Sk className="h-36 w-full rounded-[20px]" />
                <Sk className="h-20 w-full rounded" />
                <SkRows n={5} />
            </div>
        </SkPage>
    );
}
