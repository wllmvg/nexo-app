import { SkPage, SkHeader, SkEnvelopes } from '@/components/shared/Skeleton';

export default function Loading() {
    return (
        <SkPage>
            <SkHeader />
            <SkEnvelopes n={6} />
        </SkPage>
    );
}
