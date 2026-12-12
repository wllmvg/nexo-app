import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { getReportData } from '@/lib/data/reports';
import { currentPeriod } from '@/lib/period';
import { parsePrefs } from '@/lib/prefs';
import { ReportsClient } from '@/components/reports/ReportsClient';

export default async function ReportesPage({
    searchParams,
}: {
    searchParams: { month?: string };
}) {
    const { profile } = await getCurrentUserAndProfile();
    if (!profile) return null;

    const { monthStartDay } = parsePrefs(profile.prefs);
    const month = searchParams.month ?? currentPeriod(monthStartDay);
    const data = await getReportData(profile.id, month, monthStartDay);

    return <ReportsClient data={data} profile={profile} month={month} />;
}