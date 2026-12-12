<div align="center">

<img src="docs/media/icon.svg" width="112" height="112" alt="Logo de Nexo">

<h1>Nexo</h1>

**Para saber cuánta plata tienes de verdad, solo o en pareja.**

[![Funciona con Alexa](https://img.shields.io/badge/funciona%20con-Alexa-00a8e1?style=flat-square)](#también-le-puedes-hablar-a-alexa)
[![PC y celular](https://img.shields.io/badge/PC%20y%20celular-en%20el%20navegador-14c99a?style=flat-square)](#en-el-celular)

**[Para qué sirve](#para-qué-sirve)** · **[Monta el tuyo](#monta-tu-propio-nexo)** · **[Un mes con Nexo](#un-mes-con-nexo)** · **[Qué trae](#qué-trae)** · **[En pareja](#en-pareja)** · **[Alexa](#también-le-puedes-hablar-a-alexa)** · **[Preguntas](#preguntas-frecuentes)** · **[Desarrolladores](#para-desarrolladores)**

<img src="docs/media/recorrido.gif" alt="Recorrido por Nexo: inicio, presupuestos, ahorro, deudas, reportes y tendencias" width="900">

</div>

Nexo es una app para llevar tus cuentas desde el computador o el celular. Anotas lo que entra y lo que sale, y ella te dice cuánto puedes gastar, qué debes y qué pagos se vienen.

Si tienes pareja, pueden vincularse. Cada quien sigue manejando lo suyo y comparten solo lo que de verdad es de los dos.

No es un servicio donde te registras. Descargas el código y montas tu propio Nexo, con tu base de datos: [aquí está cómo](#monta-tu-propio-nexo).

> Está en una versión temprana (0.x). Las imágenes usan datos de ejemplo.

---

## Para qué sirve

Abres la app del banco, ves que hay plata y gastas. Después te acuerdas de que de ahí salía el arriendo. Nexo está pensada para eso.

| Si te pasa esto | Con Nexo |
|---|---|
| Cobras y a los pocos días no sabes en qué se fue. | Anotas cada gasto y ves el mes por categorías. |
| Ves saldo en la cuenta, pero parte ya tiene dueño. | La separas, y **Tienes** muestra solo lo que queda libre. |
| Te acuerdas del recibo cuando llega el recargo. | La campana te avisa antes de que venza. |
| Compraste a cuotas y ya perdiste la cuenta. | Ves cuáles pagaste, cuáles faltan y cuándo toca la próxima. |
| Prestaste plata y no recuerdas cuánto te han devuelto. | Cada abono queda anotado. |
| Dividir el mercado termina en cuentas en una servilleta. | La app calcula cuánto pone cada uno. |

## Los números del inicio

<img src="docs/media/inicio.png" alt="Inicio con balance neto, lo que tienes, lo que debes y tus cuentas">

- **Tienes:** la plata de tus cuentas, menos lo que ahorraste o separaste.
- **Debes:** lo que está en negativo, como el saldo usado de la tarjeta.
- **Balance neto:** lo primero menos lo segundo.
- **Ahorrado** y **Te deben:** lo que guardaste y lo que prestaste.

Un ejemplo: tienes $ 1.000.000 en el banco y separas $ 300.000 para mercado. El banco sigue mostrando un millón, pero Nexo te dice que tienes $ 700.000.

El inicio se puede acomodar: mueves los bloques, los agrandas o quitas los que no te interesan.

## Un mes con Nexo

**El día que te pagan.** Anotas el ingreso, separas lo del mercado y guardas algo en un frasco.

**Cada vez que gastas.** Tocas el botón "+", pones el valor y la categoría, y listo.

<div align="center">
<img src="docs/media/registrar.gif" alt="Registrar un gasto desde el celular" width="280">
</div>

**Cuando vence un pago.** Lo marcas como pagado y el gasto queda registrado en la cuenta que elijas.

**Al cerrar el mes.** Miras cuánto te quedó, en qué se fue y si gastaste más o menos que el mes anterior.

<div align="center">
<img src="docs/media/tendencias.gif" alt="Comparar los gastos mes a mes" width="800">
</div>

Si te pagan el 15, puedes hacer que tu mes empiece ese día.

## Qué trae

### Presupuestos

<img src="docs/media/presupuestos.png" alt="Presupuestos por categoría en forma de sobres">

Le pones un tope a cada categoría, por semana o por mes. Cada presupuesto es un sobre que muestra cuánto te queda y cambia de color cuando te acercas al límite. También puedes separar la plata para que no se te vaya en otra cosa.

### Ahorro

<img src="docs/media/ahorro.png" alt="Ahorro en frascos con el total guardado">

Creas un frasco para el viaje, otro para imprevistos, los que quieras. La plata no sale de tu cuenta, solo deja de contar como disponible. Abajo ves cuánto te sobró cada mes.

### Deudas y pagos que se repiten

<img src="docs/media/deudas.png" alt="Deudas con calendario y cuotas">

Las deudas van por cuotas, con su fecha en un calendario. El arriendo, los servicios y las suscripciones van aparte, como pagos recurrentes. Si quieres, los vencimientos también van a tu Google Calendar.

### Reportes

<img src="docs/media/reportes.png" alt="Reporte del mes con gasto por categoría y por cuenta">

Cuánto entró, cuánto salió, en qué categorías y desde qué cuentas.

### Y además

- **Cuentas:** banco, efectivo, billeteras. Puedes pasar plata entre ellas sin que cuente como gasto.
- **Tarjetas:** cupo, día de corte, fecha de pago y compras a cuotas.
- **Préstamos:** quién te debe, cuánto y qué te ha abonado.
- **A tu gusto:** temas de color, modo claro u oscuro, letra más grande y categorías propias.
- **Privacidad en el celular:** puedes ocultar los montos o pedir un PIN al abrir.
- **Tus datos:** los descargas cuando quieras, subes el extracto del banco en CSV o borras la cuenta.
- **Guía incluida:** una página dentro de la app explica cada pantalla.

<div align="center">
<img src="docs/media/guia.png" alt="Guía de uso dentro de la aplicación" width="800">
</div>

## En pareja

Creas un usuario para cada uno en tu Supabase. Luego uno le pasa su código al otro, desde Configuración, y quedan vinculados. Desde ahí aparecen dos secciones nuevas.

**Gastos compartidos.** Escribes cuánto costó algo y eliges cómo repartirlo: según lo que gana cada uno, mitad y mitad o a tu manera. Cada quien anota su parte desde su propia cuenta.

<div align="center">
<img src="docs/media/compartidos.gif" alt="Dividir una compra entre la pareja" width="800">
</div>

**Metas.** Un apartamento, un carro, unas vacaciones. Los dos aportan y se ve cuánto lleva cada uno.

¿Qué ve el otro? Las metas, los ingresos que usan para repartir y los pagos que marquen como "en pareja". Tus cuentas y tus movimientos, no.

## También le puedes hablar a Alexa

Sales de la tienda, llegas a la casa y se lo dices antes de que se te olvide.

| | |
|---|---|
| **Anotar** | Un gasto, plata que te deben o un pago mensual. |
| **Preguntar** | Tus saldos, cuánto llevas gastado, qué te falta pagar y quién te debe. |
| **Corregir** | Borrar un movimiento o anotar que ya te pagaron. |

Se activa en **Configuración > Conexiones**. Ahí generas una clave personal y la puedes quitar cuando quieras. Ojo: quien tenga esa clave puede registrar cosas a tu nombre.

La skill la montas en tu propia cuenta de AWS, siguiendo [la guía paso a paso](alexa/README.md).

## En el celular

<div align="center">
<img src="docs/media/movil-inicio.png" alt="Inicio en el celular" width="260">
<img src="docs/media/movil-transacciones.png" alt="Transacciones en el celular" width="260">
<img src="docs/media/movil-configuracion.png" alt="Configuración en el celular" width="260">
</div>

No hay que descargar nada de una tienda. Se abre en el navegador, con la barra abajo y el botón "+" siempre a mano.

## Monta tu propio Nexo

Necesitas [Node.js](https://nodejs.org) 20 o más nuevo y una cuenta gratuita en [Supabase](https://supabase.com). Para tenerlo en internet, además, una en [Vercel](https://vercel.com).

### 1. Descarga el código

```bash
git clone https://github.com/wllmvg/nexo-app.git
cd nexo-app
npm install
```

### 2. Prepara la base de datos

1. En Supabase crea un proyecto.
2. En **SQL Editor** pega y corre [`supabase/schema.sql`](supabase/schema.sql), y después [`supabase/prefs.sql`](supabase/prefs.sql).

### 3. Cierra el registro y crea tu usuario

1. **Authentication → Sign In / Providers**: apaga **Allow new users to sign up**. No te saltes este paso. La app no tiene formulario de registro, pero sin apagarlo cualquiera podría crear una cuenta llamando a tu Supabase directamente.
2. **Authentication → Users → Add user → Create new user**: correo, contraseña y marca **Auto Confirm User**.
3. Si van a ser dos, crea también el de tu pareja.

El nombre de cada uno se cambia después, en Configuración.

### 4. Conecta y prueba

Copia `.env.local.example` como `.env.local` y pon la **Project URL** y la clave **anon public** (Supabase → Project Settings → API).

```bash
npm run dev
```

Abre <http://localhost:3000/login> y entra con el usuario que creaste. La portada no tiene botón para entrar: guarda esa dirección. En <http://localhost:3000/demo> está la app completa con datos inventados, para que cualquiera la pruebe sin tocar tu base.

### 5. Súbelo a Vercel

1. Sube tu copia a GitHub e impórtala en Vercel.
2. En **Environment Variables** agrega `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`, y despliega.
3. En Supabase → **Authentication → URL Configuration** pon la dirección que te dio Vercel en **Site URL**, y agrega `https://tu-direccion/restablecer-password` a **Redirect URLs**. Sin esto no funciona recuperar la contraseña.

Google Calendar y el resumen semanal por correo son opcionales. Sus variables están explicadas en [`.env.local.example`](.env.local.example).

## Para desarrolladores

Next.js 14 (App Router y Server Actions), React 18, TypeScript, Tailwind y Supabase (Postgres, Auth y Realtime).

### Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo. Compila cada pantalla la primera vez que la abres. |
| `npm run build` y `npm start` | Versión de producción. Úsala para juzgar la velocidad. |
| `npm run lint` | ESLint. |
| `npm run typecheck` | TypeScript sin generar archivos. |
| `node src/lib/demo/demo.test.mjs` | Prueba la base en memoria de la demo (Node 22.18 o más nuevo). |
| `node alexa/test.js` | Prueba la skill con Supabase simulado. |

### Dónde está cada cosa

| Ruta | Contenido |
|---|---|
| `src/app/(app)` | Las pantallas con sesión. Cada una tiene su `loading.tsx`. |
| `src/app/page.tsx` | La portada. |
| `src/lib/data` | Lecturas. |
| `src/lib/actions` | Escrituras, como Server Actions. |
| `src/lib/demo` | La demo: datos inventados y una base en memoria. |
| `src/components` | Interfaz, agrupada por pantalla. |
| `supabase` | Esquema, funciones y políticas. |
| `alexa` | La skill y su guía. |

### Cómo está pensado

- La seguridad vive en la base: cada tabla tiene RLS. La clave **anon** es pública; la **service role** solo la usa el correo semanal y nunca debe llegar al navegador.
- El saldo de cuentas y apartados lo actualizan triggers de Postgres, no la app.
- Los colores son variables CSS por tema. Los iconos son SVG propios, en `src/components/icons.tsx`.
- En la demo, `createClient()` devuelve la base en memoria y los cambios se guardan en una cookie del visitante. Si usas un método de Supabase nuevo, agrégalo también en `src/lib/demo/db.ts`, y si cambias un trigger o un valor por defecto del esquema, refléjalo ahí.

## Preguntas frecuentes

**¿Cómo creo otra cuenta?**
Desde tu Supabase, en **Authentication → Users**. La app no deja registrarse.

**¿Se conecta con mi banco?**
No. Los movimientos los anotas tú, o subes el extracto en un archivo CSV.

**¿Sirve si no tengo pareja?**
Sí. Las secciones de pareja ni siquiera aparecen en el menú.

**¿Es obligatorio usar Alexa?**
No, es un extra.

**¿Qué pasa si me desvinculo?**
Dejan de compartir las metas y los gastos en pareja. Tus cuentas y movimientos siguen contigo.

**¿Puedo sacar mi información?**
Sí, desde Configuración > Mis datos, en CSV o en una copia completa.

## Licencia

[MIT](LICENSE). Puedes usarlo, cambiarlo y compartirlo, siempre que conserves el aviso de autoría.
