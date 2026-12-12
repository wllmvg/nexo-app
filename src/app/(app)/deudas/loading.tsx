import { SkPage, SkHeader, SkTabs, SkRows } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <SkTabs />
            <SkRows n={5} />
        </SkPage>
    );
}
