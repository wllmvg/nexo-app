import type { Account } from '@/lib/database.types';

// Tasa y fechas de la tarjeta: con ellas se calculan las cuotas. Opcionales.
export function CardTermsFields({ card }: { card?: Account }) {
    const fields = [
        { name: 'monthlyRate', label: 'Tasa mensual %', value: card?.monthly_rate, max: 100, step: '0.001' },
        { name: 'cutDay', label: 'Día de corte', value: card?.cut_day, max: 31, step: '1' },
        { name: 'payDay', label: 'Día de pago', value: card?.pay_day, max: 31, step: '1' },
    ];
    return (
        <div>
            {(card?.cut_day || card?.pay_day || card?.monthly_rate) && <input type="hidden" name="hadTerms" value="1" />}
            <div className="grid grid-cols-3 gap-2">
                {fields.map((f) => (
                    <label key={f.name} className="block text-xs font-semibold text-text-soft">
                        {f.label}
                        <input name={f.name} type="number" min={f.step === '1' ? 1 : 0} max={f.max} step={f.step} defaultValue={f.value ?? ''} className="input mt-1" />
                    </label>
                ))}
            </div>
            <p className="mt-1 text-[13px] text-text-soft">Aparecen en tu extracto. Se usan para calcular las cuotas.</p>
        </div>
    );
}
