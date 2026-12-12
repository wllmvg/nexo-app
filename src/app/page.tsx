import Image, { type StaticImageData } from 'next/image';
import { redirect } from 'next/navigation';
import { getCurrentUserAndProfile } from '@/lib/data/profile';
import { isDemo } from '@/lib/demo/server';
import { NexoMarkIcon } from '@/components/icons';
// Las mismas imágenes del README, sin copiarlas a public/.
import recorrido from '../../docs/media/recorrido.gif';
import recorridoFijo from '../../docs/media/recorrido-still.png';
import registrar from '../../docs/media/registrar.gif';
import registrarFijo from '../../docs/media/registrar-still.png';
import compartidos from '../../docs/media/compartidos.gif';
import compartidosFijo from '../../docs/media/compartidos-still.png';
import tendencias from '../../docs/media/tendencias.gif';
import tendenciasFijo from '../../docs/media/tendencias-still.png';
import presupuestos from '../../docs/media/presupuestos.png';
import ahorro from '../../docs/media/ahorro.png';
import deudas from '../../docs/media/deudas.png';
import reportes from '../../docs/media/reportes.png';
import movilInicio from '../../docs/media/movil-inicio.png';
import movilTransacciones from '../../docs/media/movil-transacciones.png';
import movilConfiguracion from '../../docs/media/movil-configuracion.png';

const REPO = 'https://github.com/wllmvg/nexo-app';
const marco = 'h-auto w-full rounded border border-border';
const titulo = 'mb-2 text-balance font-display text-3xl font-bold md:text-4xl';

const PROBLEMAS = [
  ['Cobras y a los pocos días no sabes en qué se fue.', 'Anotas cada gasto y ves el mes por categorías.'],
  ['Ves saldo en la cuenta, pero parte ya tiene dueño.', 'La separas y solo cuenta lo que queda libre.'],
  ['Te acuerdas del recibo cuando llega el recargo.', 'La campana avisa antes de que venza.'],
  ['Compraste a cuotas y ya perdiste la cuenta.', 'Ves cuáles pagaste y cuándo toca la próxima.'],
  ['Dividir el mercado termina en cuentas a mano.', 'La app calcula cuánto pone cada uno.'],
];

const PANTALLAS: [StaticImageData, string, string][] = [
  [presupuestos, 'Presupuestos como sobres', 'Un tope por categoría, por semana o por mes. Cada sobre muestra cuánto queda y cambia de color cuando te acercas.'],
  [ahorro, 'Ahorro en frascos', 'Un frasco para el viaje, otro para imprevistos. La plata no sale de tu cuenta: solo deja de contar como disponible.'],
  [deudas, 'Deudas y pagos que se repiten', 'Las deudas van por cuotas en un calendario. Arriendo, servicios y suscripciones van aparte, con aviso.'],
  [reportes, 'El mes en una hoja', 'Cuánto entró, cuánto salió, en qué categorías y desde qué cuentas.'],
];

const ALEXA = [
  ['Anotar', 'Un gasto, plata que te deben o un pago mensual.', '"Gasté 30 mil en transporte de efectivo"'],
  ['Preguntar', 'Saldos, gasto del mes, pendientes y quién te debe.', '"¿Cuánto he gastado esta semana?"'],
  ['Corregir', 'Borrar lo último o anotar que ya te pagaron.', '"Juan me pagó 20 mil"'],
];

const PREGUNTAS = [
  ['¿Se conecta con mi banco?', 'No. Anotas tú los movimientos, o subes el extracto en un archivo CSV.'],
  ['¿Sirve si no tengo pareja?', 'Sí. Las secciones de pareja ni siquiera aparecen en el menú.'],
  ['¿Es obligatorio usar Alexa?', 'No, es un extra.'],
  ['¿Cuánto cuesta montarlo?', 'Con los planes gratuitos de Supabase y Vercel alcanza para uso personal.'],
  ['¿La demo guarda algo?', 'No toca ninguna base de datos. Lo que cambies se queda en tu navegador y se borra al salir.'],
];

// Quien pide menos movimiento ve una imagen fija.
function Clip({ gif, fijo, alt, className = '', ya }: { gif: StaticImageData; fijo: StaticImageData; alt: string; className?: string; ya?: boolean }) {
  return (
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={fijo.src} />
      {/* eslint-disable-next-line @next/next/no-img-element -- next/image no deja cambiar el GIF por la imagen fija */}
      <img src={gif.src} width={gif.width} height={gif.height} alt={alt} loading={ya ? 'eager' : 'lazy'} className={`${marco} ${className}`} />
    </picture>
  );
}

// <a> y no <Link>: precargar /demo cambiaría las cookies.
function Acciones({ centrado }: { centrado?: boolean }) {
  return (
    <div className={`flex flex-wrap gap-3 ${centrado ? 'justify-center' : ''}`}>
      <a href="/demo" className="btn-primary px-6 py-3 text-sm">Probar la demo</a>
      <a href={REPO} className="rounded-sm border border-border px-6 py-3 text-sm font-semibold hover:border-primary">Descargar el código</a>
    </div>
  );
}

export default async function LandingPage() {
  const { user } = await getCurrentUserAndProfile();
  if (user && !isDemo()) redirect('/dashboard');

  return (
    <div data-theme="portada" className="force-light animate-fade-in-up min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border bg-[var(--fondo)] px-4 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-display text-lg font-bold">
            <NexoMarkIcon className="h-8 w-8" />
            Nexo
          </div>
          <nav className="flex items-center gap-6 text-sm font-semibold text-text-soft">
            <a href="#pantallas" className="hidden hover:text-text md:block">Pantallas</a>
            <a href="#pareja" className="hidden hover:text-text md:block">En pareja</a>
            <a href="#alexa" className="hidden hover:text-text md:block">Alexa</a>
            <a href="#monta" className="hidden hover:text-text md:block">Monta el tuyo</a>
            <a href="/demo" className="btn-primary px-4 py-2 text-sm">Probar la demo</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4">
        <section className="pb-8 pt-10 text-center md:pt-14">
          <h1 className="mx-auto mb-5 max-w-3xl text-balance font-display text-4xl font-extrabold leading-[1.08] tracking-tight md:text-6xl">
            Toda tu plata, en una sola pantalla
          </h1>
          <p className="mx-auto mb-8 max-w-xl text-lg text-text-soft">Solo o en pareja: cuánto tienes, cuánto debes y qué pagos se vienen.</p>
          <div className="mb-10"><Acciones centrado /></div>
          <Clip gif={recorrido} fijo={recorridoFijo} ya alt="Recorrido por Nexo: inicio, presupuestos, ahorro, deudas, reportes y tendencias" />
        </section>

        <section className="py-10">
          <h2 className={titulo}>¿Te suena?</h2>
          <ul className="mt-4">
            {PROBLEMAS.map(([pasa, solucion]) => (
              <li key={pasa} className="grid gap-2 border-t border-border py-3 md:grid-cols-2 md:gap-10">
                <p className="text-lg text-text-soft">{pasa}</p>
                <p className="text-lg font-semibold">{solucion}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded bg-surface px-5 py-8 text-center">
          <h2 className={titulo}>El banco dice una cosa. Lo que puedes gastar es otra.</h2>
          <p className="my-4 flex flex-wrap items-baseline justify-center gap-x-4 gap-y-2 font-display text-3xl font-bold tabular-nums md:text-5xl">
            <span>$1.000.000</span><span className="text-text-soft">- $300.000</span><span className="text-primary">= $700.000</span>
          </p>
          <p className="mx-auto max-w-md text-text-soft">En el banco hay un millón, pero ya separaste 300 mil para el mercado. Nexo te muestra los 700 mil.</p>
        </section>

        <section className="py-10">
          <h2 className={titulo}>Úsalo en segundos</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <article className="rounded bg-surface p-4">
              <Clip gif={tendencias} fijo={tendenciasFijo} alt="Comparar los gastos mes a mes" />
              <h3 className="mt-3 font-display text-xl font-bold">Compara mes a mes</h3>
              <p className="text-text-soft">Toca un mes y mira en qué subió o bajó el gasto.</p>
            </article>
            <article className="rounded bg-surface p-4">
              <Clip gif={compartidos} fijo={compartidosFijo} alt="Dividir una compra entre la pareja" />
              <h3 className="mt-3 font-display text-xl font-bold">Divide según lo que gana cada uno</h3>
              <p className="text-text-soft">Sin cuentas en una servilleta.</p>
            </article>
          </div>
        </section>

        <section id="pantallas" className="grid scroll-mt-20 gap-4 pb-10 md:grid-cols-2">
          {PANTALLAS.map(([img, nombre, texto]) => (
            <article key={nombre} className="rounded bg-surface p-4">
              <Image src={img} alt={`Pantalla de Nexo: ${nombre}`} sizes="(max-width: 768px) 100vw, 560px" className={marco} />
              <h2 className="mt-3 font-display text-xl font-bold">{nombre}</h2>
              <p className="text-text-soft">{texto}</p>
            </article>
          ))}
        </section>

        <section className="py-10">
          <h2 className={titulo}>En el bolsillo</h2>
          <p className="mb-5 max-w-2xl text-text-soft">No hay que descargar nada de una tienda. Se abre en el navegador, anotas un gasto en segundos y el botón de agregar está en todas las pantallas.</p>
          <div className="grid grid-cols-2 items-start gap-3 md:grid-cols-4 md:gap-4">
            <Clip gif={registrar} fijo={registrarFijo} alt="Registrar un gasto desde el celular" />
            {([[movilInicio, 'Inicio'], [movilTransacciones, 'Transacciones'], [movilConfiguracion, 'Configuración']] as const).map(([img, n]) => (
              <Image key={n} src={img} alt={`${n} en el celular`} sizes="(max-width: 768px) 50vw, 280px" className={marco} />
            ))}
          </div>
        </section>

        <section id="pareja" className="grid scroll-mt-20 gap-8 border-t border-border py-10 md:grid-cols-2">
          <div>
            <h2 className={titulo}>En pareja, sin perder lo propio</h2>
            <p className="mb-4 text-text-soft">Uno le pasa su código al otro y quedan vinculados. Aparecen dos secciones nuevas: gastos compartidos y metas.</p>
            <p className="text-text-soft">Los gastos se reparten según lo que gana cada uno, mitad y mitad o a tu manera. En las metas se ve cuánto lleva aportado cada quien.</p>
          </div>
          <dl className="space-y-3 rounded bg-surface p-5">
            <div><dt className="font-display text-lg font-bold text-primary">Qué ve el otro</dt><dd className="text-text-soft">Las metas, los ingresos que usan para repartir y los pagos marcados en pareja.</dd></div>
            <div><dt className="font-display text-lg font-bold text-primary">Qué no ve</dt><dd className="text-text-soft">Tus cuentas ni tus movimientos.</dd></div>
            <div><dt className="font-display text-lg font-bold text-primary">Si se desvinculan</dt><dd className="text-text-soft">Dejan de compartir. Cada quien conserva sus cuentas.</dd></div>
          </dl>
        </section>

        <section id="alexa" className="scroll-mt-20 border-t border-border py-10">
          <h2 className={titulo}>También le puedes hablar a Alexa</h2>
          <p className="mb-4 max-w-xl text-text-soft">Sales de la tienda, llegas a la casa y lo dices antes de que se te olvide.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {ALEXA.map(([que, detalle, frase]) => (
              <article key={que} className="rounded bg-surface p-5">
                <h3 className="font-display text-xl font-bold">{que}</h3>
                <p className="mb-4 text-text-soft">{detalle}</p>
                <p className="font-display text-lg font-semibold text-primary">{frase}</p>
              </article>
            ))}
          </div>
          <a href={`${REPO}/tree/main/alexa`} className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">Guía para montar la skill</a>
        </section>

        <section id="monta" className="scroll-mt-20 rounded bg-surface p-6 md:p-8">
          <h2 className={titulo}>Monta tu propio Nexo</h2>
          <p className="mb-4 max-w-xl text-text-soft">No hay registro aquí. Descargas el código y lo corres con tu base de datos.</p>
          <ol className="mb-5 max-w-xl list-decimal space-y-1 pl-5 marker:font-bold marker:text-primary">
            <li>Clona el repositorio.</li>
            <li>Crea un proyecto en Supabase y corre el SQL.</li>
            <li>Apaga el registro y crea tu usuario desde Supabase.</li>
            <li>Pon tus dos claves y pruébalo en tu computador.</li>
            <li>Súbelo a Vercel.</li>
          </ol>
          <a href={`${REPO}#monta-tu-propio-nexo`} className="btn-primary inline-block px-6 py-3 text-sm">Ver la guía en GitHub</a>
        </section>

        <section className="grid gap-8 py-10 md:grid-cols-2">
          <div>
            <h2 className={titulo}>Tus datos son tuyos</h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 text-text-soft marker:text-primary">
              <li>Viven en tu propia base de datos, no en la de un tercero.</li>
              <li>Los exportas a CSV o en una copia completa cuando quieras.</li>
              <li>Puedes ocultar los montos o pedir un PIN al abrir.</li>
              <li>Borras la cuenta y se va todo.</li>
            </ul>
          </div>
          <div>
            <h2 className={titulo}>Preguntas</h2>
            {PREGUNTAS.map(([q, a]) => (
              <details key={q} className="border-t border-border py-3">
                <summary className="cursor-pointer font-semibold">{q}</summary>
                <p className="mt-2 text-text-soft">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="pb-12 text-center">
          <h2 className={titulo}>Míralo funcionando</h2>
          <p className="mx-auto mb-5 max-w-md text-text-soft">La demo es la app completa con datos inventados. Toca todo lo que quieras.</p>
          <Acciones centrado />
        </section>
      </main>

      <footer className="border-t border-border px-4 py-6 text-center text-xs text-text-soft">
        Nexo - finanzas personales y en pareja - Hecho por{' '}
        <a href="https://wllmvg.github.io/" className="font-semibold text-primary underline underline-offset-4 hover:text-primary-dark">William Vega</a>
      </footer>
    </div>
  );
}
