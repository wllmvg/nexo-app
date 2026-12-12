import { SkPage, SkHeader, SkChart, SkRows } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader button={false} />
            <div className="mb-5">
                <SkChart className="h-72" />
            </div>
            <SkRows n={4} />
        </SkPage>
    );
}
