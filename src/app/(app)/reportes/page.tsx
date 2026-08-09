import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getReportData } from '@/lib/data/reports';
import { currentMonthStr } from '@/lib/reports-utils';
import { ReportsClient } from '@/components/reports/ReportsClient';

export default async function ReportesPage({
    searchParams,
}: {
    searchParams: { month?: string };
}) {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const month = searchParams.month ?? currentMonthStr();
    const data = await getReportData(profile.id, month);

    return <ReportsClient data={data} profile={profile} month={month} />;
}