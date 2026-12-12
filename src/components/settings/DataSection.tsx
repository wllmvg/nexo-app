export function ExportSection() {
    const button = 'inline-block rounded-sm border border-border bg-surface-alt px-4 py-2.5 text-sm font-semibold';
    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-1 font-display text-base font-semibold">Descargar</h3>
            <p className="mb-3 text-sm text-text-soft">Los archivos llevan tu información financiera: guárdalos en un lugar seguro.</p>
            <div className="flex flex-wrap gap-2">
                <a href="/api/export?type=csv" download className={button}>Movimientos para Excel</a>
                <a href="/api/export?type=json" download className={button}>Copia de todos mis datos</a>
            </div>
        </div>
    );
}

export function HelpSection({ version }: { version: string }) {
    const items = [
        ['Tienes', 'Es la plata de tus cuentas sin contar lo que ahorraste o separaste.'],
        ['Ahorrar y separar', 'Ahorrar guarda plata para después. Separar la deja lista para un presupuesto. En los dos casos sigue en tu cuenta.'],
        ['Gastos compartidos', 'Divide una compra según lo que gana cada uno, mitad y mitad o a tu manera. Cada quien guarda su parte.'],
        ['Pagos recurrentes', 'Están en Deudas. Toca el círculo para marcarlos como pagados.'],
    ];
    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-3 font-display text-base font-semibold">Cómo se usa Nexo</h3>
            {items.map(([title, text]) => (
                <details key={title} className="border-t border-border py-2.5">
                    <summary className="min-h-8 cursor-pointer text-sm font-semibold">{title}</summary>
                    <p className="mt-1 text-sm text-text-soft">{text}</p>
                </details>
            ))}
            <p className="border-t border-border pt-3 text-xs text-text-soft">Versión {version}</p>
        </div>
    );
}
