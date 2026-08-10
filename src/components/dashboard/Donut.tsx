// pathLength=100 deja expresar el arco directamente en porcentaje, sin
// calcular la circunferencia real del círculo a mano.
export function Donut({ income, expenses }: { income: number; expenses: number }) {
    const total = income + expenses || 1;
    const pctOut = (expenses / total) * 100;

    return (
        <svg viewBox="0 0 36 36" className="h-[52px] w-[52px] shrink-0">
            <circle cx={18} cy={18} r={15.5} fill="none" strokeWidth={4} pathLength={100} style={{ stroke: 'var(--surface-alt)' }} />
            <circle
                cx={18}
                cy={18}
                r={15.5}
                fill="none"
                strokeWidth={4}
                pathLength={100}
                strokeDasharray={`${pctOut} ${100 - pctOut}`}
                strokeDashoffset={25}
                transform="rotate(-90 18 18)"
                style={{ stroke: 'var(--negative)' }}
            />
        </svg>
    );
}
