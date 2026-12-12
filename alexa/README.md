# Nexo en Alexa

Con esta guía creas tu propia skill para hablarle a Nexo. El código corre en una función de AWS Lambda de tu cuenta. Calcula unos 30 minutos la primera vez.

```
"Alexa, abre mi asistente"  →  tu skill  →  tu función en AWS Lambda  →  tu base de Supabase
```

## Antes de empezar

- Nexo funcionando, con `supabase/schema.sql` ya aplicado en tu base.
- Una cuenta en la [consola de Alexa](https://developer.amazon.com/alexa/console/ask), con el **mismo correo de tu Echo**. Si usas otro, la skill no aparece en el parlante.
- Una cuenta de [AWS](https://aws.amazon.com).

Y ten a la mano estos tres datos:

| Variable | Dónde sale |
|---|---|
| `NEXO_URL` | Supabase → Project Settings → API → **Project URL** |
| `NEXO_ANON` | En la misma pantalla, la clave **anon public** |
| `NEXO_TOKEN` | Nexo → **Configuración → Conexiones → Generar clave**. Se muestra una sola vez |

`NEXO_TOKEN` es la delicada: quien la tenga puede anotar cosas en tus finanzas. No la pegues en el código ni la subas a GitHub. Si se te escapa, genera otra en Nexo y la anterior deja de servir.

## 1. La cuenta de AWS

Si ya tienes una, salta al paso 2.

1. En <https://aws.amazon.com> pulsa **Create an AWS account** y activa la verificación en dos pasos.
2. Cuando pregunte el plan, mira bien: el **Free plan** se cierra solo a los 6 meses y la skill dejaría de responder. Con **Paid plan**, el uso de una skill personal cabe de sobra en la capa gratuita de Lambda.
3. Busca **Budgets** → **Create budget** → **Zero spend budget** y pon tu correo. Te avisa apenas algo cueste dinero.

## 2. Crear la skill

1. En la consola de Alexa: **Create Skill**.
2. Nombre `Mi asistente`, idioma **Spanish (MX)** (o **Spanish (US)**, el que tenga tu Echo).
3. **Other** → **Custom** → **Provision your own** → **Start from scratch**.
4. Copia el **Skill ID** (empieza por `amzn1.ask.skill.`). Lo pide el paso 4.

## 3. Crear la función en Lambda

1. Arriba a la derecha elige la región **US East (N. Virginia)**, antes de crear nada.
2. **Lambda** → **Create function** → **Author from scratch**:
   - **Function name:** `nexo-alexa`
   - **Runtime:** Node.js 22.x o más nuevo
3. En **Code source**, renombra `index.mjs` a `index.js`, borra lo que trae y pega todo [`lambda/index.js`](lambda/index.js). Pulsa **Deploy**.
4. **Configuration** → **General configuration** → **Edit**: **Memory** 128 MB y **Timeout** 10 segundos. Con los 3 segundos de fábrica se corta.
5. **Configuration** → **Environment variables** → **Edit**: agrega `NEXO_URL`, `NEXO_ANON` y `NEXO_TOKEN` → **Save**.

## 4. Unir las dos

1. En la función, **Add trigger** → **Alexa** → **Skill ID verification: Enable** → pega el Skill ID → **Add**. Así solo tu skill puede llamarla.
2. Copia el **Function ARN**, arriba a la derecha.
3. Vuelve a la consola de Alexa: **Build** → **Endpoint** → **AWS Lambda ARN** → pégalo en **Default Region** → **Save**.

## 5. Cargar las frases

1. **Build** → **Interaction Model** → **JSON Editor**.
2. Pega todo [`interaction-model.json`](interaction-model.json) → **Save** → **Build skill**.

El nombre para abrirla es "mi asistente". Si quieres otro, cambia `invocationName` en ese JSON antes de construir.

## 6. Probar

En la pestaña **Test**, cambia **Off** por **Development** y escribe o di:

1. `abre mi asistente`
2. `cuánto tengo`
3. `gasté veinte mil en comida de nequi`, y responde `sí`
4. `borra el último`, y responde `sí`

Revisa en la app que el movimiento haya aparecido y luego desaparecido. Si va bien aquí, ya funciona en tu Echo. No hay que publicar la skill: en modo Development solo la usas tú.

## Qué le puedes decir

| Para | Di |
|---|---|
| Anotar un gasto | "gasté 30 mil en transporte de efectivo" |
| Anotar que te deben | "Juan me debe 50 mil" |
| Crear un pago mensual | "crea un pago mensual de internet" |
| Saber cuánto tienes | "cuánto tengo" o "cuánto tengo en Nequi" |
| Saber cuánto has gastado | "cuánto he gastado esta semana" |
| Ver lo pendiente | "qué me falta pagar" |
| Ver quién te debe | "quién me debe" o "cuánto me debe Juan" |
| Anotar que te pagaron | "Juan me pagó 20 mil" |
| Deshacer | "borra el último" |

De una sola vez también sirve: "Alexa, pregúntale a mi asistente cuánto tengo".

Si falta un dato, Alexa lo pregunta. Antes de anotar o borrar pide confirmación. Solo borra movimientos que se anotaron con Alexa.

## Si algo falla

Los errores quedan en Lambda → **Monitor** → **View CloudWatch logs**.

| Lo que pasa | Qué revisar |
|---|---|
| `Cannot find module 'index'` | El archivo sigue llamándose `index.mjs`. |
| `Task timed out after 3.00 seconds` | El Timeout del paso 3. |
| "Falta configurar la skill" | Alguna de las tres variables no está. |
| "La clave de Alexa no sirve" | Genera otra en Nexo y actualiza `NEXO_TOKEN`. |
| "No pude conectar con Nexo" | `NEXO_URL` o `NEXO_ANON` mal copiadas, o falta correr `schema.sql`. |
| "No encontré esa cuenta" | Di el nombre como está en Nexo. |
| Alexa dice que hubo un problema y no hay registros | El ARN o el Skill ID del paso 4. |
| El Echo no conoce la skill | La consola de Alexa y el Echo usan correos distintos, o el idioma no coincide. |

## Para quien cambie el código

`node alexa/test.js` prueba la función sin tocar ninguna base real. Si agregas una intención, va en los dos archivos: el JSON y la Lambda.
