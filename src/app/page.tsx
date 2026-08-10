import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUserAndProfile } from '@/lib/data/profile';
import {
  HeartIcon, UsersIcon, LandmarkIcon, TargetIcon, PiggyBankIcon, RepeatIcon, BarChartIcon,
  UserIcon, ArrowLeftRightIcon, AlertCircleIcon, ReceiptIcon, FlagIcon,
} from '@/components/icons';

const FEATURES = [
  { Icon: LandmarkIcon, label: 'Cuentas y tarjetas', desc: 'Débito, crédito y efectivo, todo junto' },
  { Icon: TargetIcon, label: 'Presupuestos', desc: 'Cuánto planeas gastar por categoría' },
  { Icon: PiggyBankIcon, label: 'Ahorro y metas', desc: 'Aparta plata sin que desaparezca de tus cuentas' },
  { Icon: RepeatIcon, label: 'Pagos recurrentes', desc: 'Recordatorios antes de cada vencimiento' },
  { Icon: BarChartIcon, label: 'Reportes y tendencias', desc: 'A dónde se fue la plata, mes a mes' },
  { Icon: UsersIcon, label: 'Gastos compartidos', desc: 'Cada quien registra su parte, desde su cuenta' },
];

const PAIN_POINTS = [
  'Cobras y a los pocos días ya no sabes en qué se fue la plata.',
  'Se te olvida un pago recurrente hasta que llega el recargo.',
  'Tienen una meta en pareja pero nadie sabe cuánto llevan de verdad.',
  'Ves saldo en la cuenta, pero no sabes cuánto de eso ya está comprometido.',
];

const STEPS = [
  { Icon: UserIcon, title: 'Crea tu cuenta', desc: 'Sola, o únete con el código de invitación de tu pareja.' },
  { Icon: LandmarkIcon, title: 'Agrega tus cuentas', desc: 'Débito, crédito, efectivo — las que uses de verdad.' },
  { Icon: ArrowLeftRightIcon, title: 'Registra tus movimientos', desc: 'Gastos e ingresos, con categoría y cuenta de origen.' },
  { Icon: FlagIcon, title: 'Compartan lo que quieran', desc: 'Metas y gastos en pareja, sin dejar de controlar cada cuenta propia.' },
];

export default async function LandingPage() {
  const { user } = await getCurrentUserAndProfile();
  if (user) redirect('/dashboard');

  return (
    <div data-theme="sylveon">
      <header className="sticky top-0 z-40 border-b border-border bg-surface/90 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2 font-display text-lg font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-surface">
              <HeartIcon className="h-4 w-4" />
            </span>
            Nexo
          </div>
          <nav className="hidden items-center gap-6 text-sm font-medium text-text-soft sm:flex">
            <a href="#como-funciona" className="hover:text-text">Cómo funciona</a>
            <a href="#funciones" className="hover:text-text">Funciones</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-sm px-3 py-2 text-sm font-semibold text-text-soft hover:text-text">
              Iniciar sesión
            </Link>
            <Link href="/signup" className="rounded-sm bg-primary px-4 py-2 text-sm font-semibold text-surface">
              Crear cuenta
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4">
        {/* Hero */}
        <section className="flex flex-col items-center py-16 text-center">
          <span className="mb-4 flex items-center gap-1.5 rounded-full border border-border bg-surface-alt px-3 py-1 text-xs font-semibold text-text-soft">
            <UsersIcon className="h-3.5 w-3.5" /> Para ti, o para los dos
          </span>
          <h1 className="mb-3 max-w-2xl font-display text-4xl font-semibold leading-tight sm:text-5xl">
            Tu plata, bajo control — sin perder de vista la de los dos
          </h1>
          <p className="mb-8 max-w-lg text-sm text-text-soft sm:text-base">
            Cuentas, presupuestos, deudas y metas compartidas en un solo lugar. Cada quien controla las suyas; comparten
            solo lo que decidan compartir.
          </p>
          <div className="mb-6 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="rounded-sm bg-primary px-6 py-3 text-sm font-semibold text-surface">
              Crear cuenta gratis
            </Link>
            <a href="#como-funciona" className="rounded-sm border border-border bg-surface px-6 py-3 text-sm font-semibold">
              Ver cómo funciona
            </a>
          </div>
          <p className="text-xs text-text-soft">Gratis · Sin tarjeta · Tus datos quedan en tu cuenta</p>
        </section>

        {/* Pain points */}
        <section className="py-10">
          <h2 className="mb-6 text-center font-display text-2xl font-semibold">¿Te pasa esto?</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PAIN_POINTS.map((text) => (
              <div key={text} className="flex items-start gap-3 rounded bg-surface border border-border p-4 shadow">
                <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-negative" />
                <p className="text-sm">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como-funciona" className="py-14">
          <h2 className="mb-8 text-center font-display text-2xl font-semibold">Cómo funciona</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ Icon, title, desc }, i) => (
              <div key={title} className="text-center">
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-surface">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mb-1 text-xs font-bold text-text-soft">Paso {i + 1}</div>
                <div className="mb-1 font-display text-base font-semibold">{title}</div>
                <p className="text-xs text-text-soft">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Funciones */}
        <section id="funciones" className="py-14">
          <h2 className="mb-8 text-center font-display text-2xl font-semibold">Todo lo que necesitas para ordenar tu plata</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {FEATURES.map(({ Icon, label, desc }) => (
              <div key={label} className="rounded bg-surface border border-border p-4 text-center shadow">
                <Icon className="mx-auto mb-2 h-5 w-5 text-primary-dark" />
                <div className="text-xs font-semibold">{label}</div>
                <div className="mt-1 text-[11px] text-text-soft">{desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA final */}
        <section className="flex flex-col items-center rounded bg-surface border border-border p-10 text-center shadow mb-14">
          <ReceiptIcon className="mb-3 h-6 w-6 text-primary-dark" />
          <h2 className="mb-2 font-display text-2xl font-semibold">Empieza a ordenar tu plata hoy</h2>
          <p className="mb-6 max-w-md text-sm text-text-soft">
            Crea tu cuenta en menos de dos minutos. Invita a tu pareja cuando quieras.
          </p>
          <Link href="/signup" className="rounded-sm bg-primary px-6 py-3 text-sm font-semibold text-surface">
            Crear cuenta gratis
          </Link>
        </section>
      </main>

      <footer className="border-t border-border px-4 py-6 text-center text-xs text-text-soft">
        Nexo — finanzas personales y en pareja
      </footer>
    </div>
  );
}
