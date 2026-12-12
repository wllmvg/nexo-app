import Link from 'next/link';
import {
    AlertCircleIcon, ArrowLeftRightIcon, BarChartIcon, CoinsIcon, CreditCardIcon, FlagIcon, HomeIcon,
    LandmarkIcon, PiggyBankIcon, RepeatIcon, SettingsIcon, TargetIcon, TrendingUpIcon, UsersIcon,
} from '@/components/icons';

type Topic = {
    id: string;
    Icon: typeof HomeIcon;
    title: string;
    href?: string;
    intro: string;
    points: [string, string][];
    example?: string;
};

// Lo que explica esta página debe coincidir con la app: si cambia una pantalla, cambia aquí.
const TOPICS: Topic[] = [
    {
        id: 'empezar', Icon: HomeIcon, title: 'Para empezar',
        intro: 'Cuatro pasos y la app ya te dice cuánto tienes de verdad.',
        points: [
            ['1. Crea tus cuentas', 'En Cuentas agrega las que usas: efectivo, débito, billeteras. Pon el saldo que tienen hoy.'],
            ['2. Agrega tus tarjetas', 'En Tarjetas, con cupo, día de corte y día de pago.'],
            ['3. Registra lo que se mueve', 'Toca el botón "+" y elige Gasto, Ingreso o Transferencia.'],
            ['4. Planea', 'Crea presupuestos, anota tus pagos fijos y abre un ahorro.'],
        ],
    },
    {
        id: 'numeros', Icon: AlertCircleIcon, title: 'Qué significa cada número',
        intro: 'Los totales del inicio salen de aquí.',
        points: [
            ['Tienes', 'La plata de tus cuentas, menos lo que ahorraste o separaste. Es lo que puedes gastar.'],
            ['Debes', 'Lo que está en negativo, por ejemplo el saldo usado de tus tarjetas.'],
            ['Balance neto', 'Tienes menos Debes.'],
            ['Ahorrado', 'El total de tus ahorros. Se muestra al tocar el ojo.'],
            ['Te deben', 'Lo que prestaste y aún no te han pagado.'],
        ],
        example: 'Si tienes $ 1.000.000 en la cuenta y separas $ 300.000 para mercado, Tienes muestra $ 700.000. La plata sigue en la cuenta.',
    },
    {
        id: 'movimientos', Icon: ArrowLeftRightIcon, title: 'Transacciones', href: '/transacciones',
        intro: 'Todo lo que entra y sale, con su categoría y su cuenta.',
        points: [
            ['Gasto o ingreso', 'Elige categoría, cuenta, valor y fecha. Las etiquetas y la descripción son opcionales.'],
            ['Transferencia', 'Mueve plata entre tus cuentas. No cuenta como gasto ni como ingreso.'],
            ['Buscar', 'Filtra por texto, tipo, categoría o cuenta.'],
            ['Importar', 'En Configuración > Mis datos puedes subir un CSV del banco.'],
        ],
    },
    {
        id: 'cuentas', Icon: LandmarkIcon, title: 'Cuentas', href: '/cuentas',
        intro: 'De dónde sale y a dónde llega tu plata.',
        points: [
            ['Saldo', 'Cambia solo con cada movimiento que registras.'],
            ['Privadas', 'Tus cuentas y movimientos solo los ves tú, aunque tengas pareja vinculada.'],
        ],
    },
    {
        id: 'tarjetas', Icon: CreditCardIcon, title: 'Tarjetas', href: '/tarjetas',
        intro: 'El cupo que te queda y cuándo pagar.',
        points: [
            ['Cuotas', 'Al registrar un gasto con tarjeta escribe a cuántas cuotas lo pasaste.'],
            ['Corte y pago', 'Lo que compras antes del día de corte entra en ese extracto; después, en el siguiente.'],
            ['Pagar la tarjeta', 'Es una transferencia desde tu cuenta hacia la tarjeta.'],
        ],
    },
    {
        id: 'deudas', Icon: RepeatIcon, title: 'Deudas y pagos recurrentes', href: '/deudas',
        intro: 'Dos pestañas: lo que debes a cuotas y lo que se repite.',
        points: [
            ['Deudas', 'Créditos o préstamos que te hicieron. Cada cuota tiene su fecha; márcala cuando la pagues.'],
            ['Pagos recurrentes', 'Arriendo, servicios, suscripciones. Toca el círculo para marcarlo pagado: se registra el gasto en la cuenta que elijas.'],
            ['En pareja', 'Un pago marcado "en pareja" lo ven los dos.'],
            ['Vencidos', 'Lo que no pagaste sigue apareciendo en rojo hasta que lo marques.'],
        ],
    },
    {
        id: 'prestamos', Icon: CoinsIcon, title: 'Préstamos', href: '/prestamos',
        intro: 'La plata que tú prestaste.',
        points: [
            ['Registrar', 'Anota a quién, cuánto y desde qué cuenta salió.'],
            ['Abonos', 'Si te pagan una parte, escribe cuánto; el resto queda pendiente.'],
        ],
    },
    {
        id: 'presupuestos', Icon: TargetIcon, title: 'Presupuestos', href: '/presupuestos',
        intro: 'Cuánto planeas gastar en cada categoría, por semana o por mes.',
        points: [
            ['Colores', 'La barra cambia a ámbar cuando te acercas al límite y a rojo cuando lo pasas.'],
            ['Separar dinero', 'Aparta desde una cuenta la plata de ese presupuesto. Deja de contar en Tienes.'],
            ['Gastar lo separado', 'Al registrar el gasto, elige que sale de ahí para que no se reste dos veces.'],
        ],
    },
    {
        id: 'ahorro', Icon: PiggyBankIcon, title: 'Ahorro', href: '/ahorro',
        intro: 'Frascos para guardar lo que te sobra.',
        points: [
            ['Guardar', 'Crea un frasco y agrégale dinero desde una cuenta.'],
            ['Sacar', 'Con "Devolver a Tienes" vuelve a quedar disponible.'],
            ['Historial', 'Abajo ves cuánto te quedó cada mes: ingresos menos gastos.'],
        ],
    },
    {
        id: 'metas', Icon: FlagIcon, title: 'Metas en pareja', href: '/metas',
        intro: 'Ahorrar juntos para algo concreto.',
        points: [
            ['Aportar o retirar', 'Cada uno registra lo suyo desde su cuenta y la meta muestra cuánto lleva cada quien.'],
            ['Vínculo', 'Aparece en el menú cuando vinculan las dos cuentas en Configuración > Pareja.'],
        ],
    },
    {
        id: 'compartidos', Icon: UsersIcon, title: 'Gastos compartidos', href: '/gastos-compartidos',
        intro: 'Dividir una compra en tres pasos: cuánto costó, cómo se reparte y de qué cuenta pagas.',
        points: [
            ['Según lo que ganan', 'Cada uno pone en proporción a sus ingresos registrados.'],
            ['Mitad y mitad', 'Partes iguales.'],
            ['A mi manera', 'Tú decides cuánto pone cada uno.'],
            ['Tu parte', 'Solo se guarda tu parte. Tu pareja registra la suya desde su cuenta.'],
        ],
        example: 'Si tú ganas $ 2.000.000 y tu pareja $ 1.000.000, de un mercado de $ 300.000 te tocan $ 200.000 y a tu pareja $ 100.000.',
    },
    {
        id: 'reportes', Icon: BarChartIcon, title: 'Reportes', href: '/reportes',
        intro: 'El resumen de un mes.',
        points: [
            ['Qué ves', 'Lo que te quedó o gastaste de más, gasto por categoría y por cuenta, presupuestos y cuotas pagadas.'],
            ['Otros meses', 'Usa las flechas para cambiar de mes.'],
        ],
    },
    {
        id: 'tendencias', Icon: TrendingUpIcon, title: 'Tendencias', href: '/tendencias',
        intro: 'Comparar tus gastos de los últimos seis meses.',
        points: [['Toca un mes', 'Verás en qué se fue la plata y cuánto cambió frente al mes anterior.']],
    },
    {
        id: 'ajustes', Icon: SettingsIcon, title: 'Ajustes útiles', href: '/configuracion',
        intro: 'Para que la app se acomode a ti.',
        points: [
            ['Mi mes empieza el día', 'Si te pagan el 15, ponlo así y los resúmenes van del 15 al 14.'],
            ['Categorías', 'Crea, renombra u oculta las que quieras.'],
            ['Avisos', 'La campana te recuerda pagos por vencer, cuotas y presupuestos al límite.'],
            ['Privacidad', 'Puedes ocultar montos y pedir un PIN en este dispositivo.'],
            ['Tus datos', 'Descárgalos cuando quieras desde Mis datos.'],
        ],
    },
];

export default function GuiaPage() {
    return (
        <div className="mx-auto max-w-3xl">
            <h1 className="font-display text-2xl font-extrabold">Cómo se usa Nexo</h1>
            <p className="mb-4 text-sm text-text-soft">Qué hace cada parte y qué significa cada número.</p>

            <nav aria-label="Temas de la guía" className="mb-6 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
                {TOPICS.map((t) => (
                    <a key={t.id} href={`#${t.id}`} className="flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-border bg-surface px-3 text-sm font-semibold hover:bg-surface-alt">
                        <t.Icon className="h-4 w-4 text-primary-dark" />
                        {t.title}
                    </a>
                ))}
            </nav>

            <div className="space-y-4">
                {TOPICS.map((t) => (
                    <section key={t.id} id={t.id} aria-labelledby={`${t.id}-titulo`} className="scroll-mt-4 rounded-[18px] border border-border bg-surface p-[18px] shadow">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 id={`${t.id}-titulo`} className="flex items-center gap-2 font-display text-lg font-bold">
                                <t.Icon className="h-5 w-5 text-primary-dark" />
                                {t.title}
                            </h2>
                            {t.href && (
                                <Link href={t.href} aria-label={`Ir a ${t.title}`} className="flex min-h-11 items-center rounded-[10px] px-3 text-sm font-bold text-primary-dark hover:bg-surface-alt">
                                    Ir
                                </Link>
                            )}
                        </div>
                        <p className="mb-2 text-sm text-text-soft">{t.intro}</p>
                        <dl className="divide-y divide-border">
                            {t.points.map(([term, text]) => (
                                <div key={term} className="py-2.5 sm:grid sm:grid-cols-[190px_1fr] sm:gap-3">
                                    <dt className="text-sm font-bold">{term}</dt>
                                    <dd className="text-sm text-text-soft">{text}</dd>
                                </div>
                            ))}
                        </dl>
                        {t.example && (
                            <p className="mt-2 rounded-[10px] bg-surface-alt p-3 text-sm">
                                <b>Ejemplo.</b> {t.example}
                            </p>
                        )}
                    </section>
                ))}
            </div>
        </div>
    );
}
