export function SmartSplitInfoCard() {
    return (
        <div className="rounded bg-surface border border-border p-5 shadow">
            <h3 className="mb-2 font-display text-base font-semibold">División inteligente de gastos</h3>
            <p className="text-sm text-text-soft">
                Disponible en <b className="text-text">Gastos compartidos</b> (sección &quot;Pareja&quot;): cada quien
                registra sus fuentes de ingreso y la app calcula qué proporción del gasto le corresponde a cada persona —
                no 50/50, sino según lo que gana cada quien. El % se puede ajustar a mano si lo necesitas.
            </p>
        </div>
    );
}