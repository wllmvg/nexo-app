export function StatCard({
  title,
  value,
  tone = 'neutral',
  sub,
}: {
  title: string;
  value: string;
  tone?: 'positive' | 'negative' | 'neutral';
  sub?: string;
}) {
  const toneClass = tone === 'positive' ? 'text-positive' : tone === 'negative' ? 'text-negative' : 'text-text';
  return (
    <div className="rounded bg-surface border border-border p-5 shadow">
      <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-text-soft">{title}</h3>
      <div className={`font-mono text-2xl font-bold ${toneClass}`}>{value}</div>
      {sub && <div className="mt-2.5 text-[13px] text-text-soft">{sub}</div>}
    </div>
  );
}
