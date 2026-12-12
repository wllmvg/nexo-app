<div align="center">

<img src="docs/media/icon.svg" width="112" height="112" alt="Logo de Nexo">

<h1>Nexo</h1>

**Tus finanzas y las de tu pareja, claras y en un solo lugar.**

[![versión 0.1](https://img.shields.io/badge/versión-0.1-2f6feb?style=flat-square)](package.json)
[![Next.js 14](https://img.shields.io/badge/Next.js-14-111111?style=flat-square)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-2f8a5c?style=flat-square)](https://supabase.com)
[![Funciona con Alexa](https://img.shields.io/badge/funciona%20con-Alexa-00a8e1?style=flat-square)](#funciona-con-alexa)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square)](tsconfig.json)
[![PC y móvil](https://img.shields.io/badge/PC%20y%20móvil-adaptable-14c99a?style=flat-square)](#en-el-celular)

**[Instalar](#instalación)** · **[En acción](#en-acción)** · **[Funciones](#funciones)** · **[Alexa](#funciona-con-alexa)** · **[En el celular](#en-el-celular)** · **[Privacidad](#privacidad)**

<img src="docs/media/recorrido.gif" alt="Recorrido por Nexo: inicio, presupuestos, ahorro, deudas, reportes y tendencias" width="900">

</div>

Nexo es una aplicación web para llevar las finanzas personales y, si quieres, las de pareja. Cada persona tiene sus cuentas privadas y comparten solo lo que deciden: metas, gastos y algunos pagos. Responde la pregunta de todos los días: **cuánta plata tienes de verdad**, descontando lo que ya ahorraste o separaste. Y **funciona con Alexa**: puedes registrar un gasto o preguntar tus saldos hablando.

> **Estado:** versión temprana (0.x). Los pantallazos usan datos de ejemplo.

---

## En acción

<table>
  <tr>
    <td width="33%" align="center"><img src="docs/media/registrar.gif" alt="Registrar un gasto desde el celular" width="260"><br><b>Registrar en segundos.</b> El botón "+" está en todas las pantallas.</td>
    <td width="67%">
      <img src="docs/media/compartidos.gif" alt="Dividir una compra entre la pareja"><br>
      <b>Dividir una compra.</b> Escribe cuánto costó y ves al instante cuánto pone cada uno.<br><br>
      <img src="docs/media/tendencias.gif" alt="Comparar los gastos mes a mes"><br>
      <b>Comparar meses.</b> Toca un mes y mira en qué subió o bajó el gasto.
    </td>
  </tr>
</table>

## Funciones

<table>
  <tr>
    <td width="50%"><img src="docs/media/presupuestos.png" alt="Presupuestos por categoría en forma de sobres"></td>
    <td width="50%"><img src="docs/media/ahorro.png" alt="Ahorro en frascos con el total guardado"></td>
  </tr>
  <tr>
    <td><b>Presupuestos como sobres.</b> Ves cuánto te queda en cada uno y puedes separar la plata para que no se gaste en otra cosa.</td>
    <td><b>Ahorro en frascos.</b> Guarda lo que te sobra sin moverlo de tus cuentas y mira cuánto guardaste cada mes.</td>
  </tr>
  <tr>
    <td><img src="docs/media/reportes.png" alt="Reporte del mes con gasto por categoría y por cuenta"></td>
    <td><img src="docs/media/deudas.png" alt="Deudas con calendario y cuotas"></td>
  </tr>
  <tr>
    <td><b>Reportes del mes.</b> Cuánto entró, cuánto salió y en qué.</td>
    <td><b>Deudas y pagos recurrentes.</b> Cuotas en un calendario y avisos antes de cada vencimiento.</td>
  </tr>
  <tr>
    <td><img src="docs/media/inicio.png" alt="Inicio con balance neto, lo que tienes y lo que debes"></td>
    <td><img src="docs/media/guia.png" alt="Guía de uso dentro de la aplicación"></td>
  </tr>
  <tr>
    <td><b>Inicio claro.</b> Balance, deudas, ahorro y cuentas de un vistazo.</td>
    <td><b>Guía incluida.</b> Una página explica cada pantalla y qué significa cada número.</td>
  </tr>
</table>

Y además:

- **Cuentas y tarjetas:** débito, efectivo y crédito con cupo, corte, fecha de pago y cuotas.
- **Préstamos:** lo que te deben, con abonos parciales.
- **Metas en pareja:** cuánto ha aportado cada uno.
- **Inicio a tu gusto:** mueve, agranda o quita bloques.
- **Ajustes:** temas, tamaño de letra, mes que empieza el día que te pagan, categorías propias y PIN por dispositivo.
- **Tus datos:** exporta a CSV o JSON, importa el extracto del banco o elimina la cuenta.
- **Conexiones opcionales:** Google Calendar, Alexa y resumen semanal por correo.

## Funciona con Alexa

Di lo que gastaste mientras todavía te acuerdas. Con Alexa puedes:

| | |
|---|---|
| **Registrar** | Un gasto, plata que te deben o un pago mensual. |
| **Preguntar** | Tus saldos, cuánto llevas gastado, qué te falta pagar y quién te debe. |
| **Corregir** | Buscar y borrar un movimiento, o anotar que ya te pagaron un préstamo. |

Se activa en **Configuración > Conexiones**, donde generas una clave personal que puedes revocar cuando quieras. Las funciones que usa la voz vienen en [`supabase/schema.sql`](supabase/schema.sql); la skill de Alexa se configura aparte y no está en este repositorio.

## En el celular

<div align="center">
<img src="docs/media/movil-inicio.png" alt="Inicio en el celular" width="260">
<img src="docs/media/movil-transacciones.png" alt="Transacciones en el celular" width="260">
<img src="docs/media/movil-configuracion.png" alt="Configuración en el celular" width="260">
</div>

No hay que instalar nada: se usa en el navegador, con barra inferior y un botón para registrar un gasto desde cualquier pantalla.

## Privacidad

- **Cada quien ve lo suyo.** Las reglas de la base de datos (Row Level Security) impiden que otra persona lea tus cuentas y movimientos.
- **Compartido solo lo compartido:** metas, ingresos para el reparto y los pagos marcados "en pareja".
- **Tu base de datos.** Nexo corre sobre tu propio proyecto de Supabase.

## Instalación

Necesitas [Node.js](https://nodejs.org) 20 o superior y un proyecto de [Supabase](https://supabase.com).

1. Descarga el código e instala las dependencias.

   ```bash
   git clone https://github.com/wllmvg/nexo-app.git
   cd nexo-app
   npm install
   ```

2. En el SQL Editor de Supabase ejecuta [`supabase/schema.sql`](supabase/schema.sql) y después [`supabase/prefs.sql`](supabase/prefs.sql).

3. Copia `.env.local.example` como `.env.local` y pon la URL y la clave `anon` de tu proyecto.

4. Arranca la aplicación y abre `http://localhost:3000`.

   ```bash
   npm run dev
   ```

### Opcional

| Función | Variables |
|---|---|
| Google Calendar | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TOKEN_ENCRYPTION_KEY` |
| Resumen semanal por correo ([Resend](https://resend.com) y cron de Vercel) | `CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM` |

Cómo obtener cada una está explicado en [`.env.local.example`](.env.local.example).

## Tecnología

Next.js 14 (App Router y Server Actions), React 18, TypeScript, Tailwind CSS, Supabase (autenticación y Postgres) y Motion.

```bash
npm run typecheck
npm run lint
npm run build
```
