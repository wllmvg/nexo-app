// Skill de Alexa para Nexo. Sin dependencias: se pega tal cual en una función de AWS Lambda (Node.js 22 o más nuevo).
// Variables de entorno de la función: NEXO_URL, NEXO_ANON y NEXO_TOKEN (ver alexa/README.md).

const ERRORES = {
  token_invalido: 'La clave de Alexa no sirve. Genera otra en Configuración, Conexiones, y cámbiala en la función.',
  cuenta_no_encontrada: 'No encontré esa cuenta en Nexo.',
  monto_invalido: 'No entendí el valor.',
  dia_invalido: 'El día debe estar entre 1 y 31.',
  prestamo_no_encontrado: 'No encontré un préstamo pendiente a ese nombre.',
  varios_prestamos: 'Esa persona te debe varios préstamos. Márcalo desde la app.',
  monto_mayor_al_pendiente: 'Ese valor es mayor que lo que te debe.',
};
const PERIODOS = { dia: 'Hoy', semana: 'Esta semana', mes: 'Este mes' };

async function nexo(funcion, params) {
  const { NEXO_URL, NEXO_ANON, NEXO_TOKEN } = process.env;
  const res = await fetch(`${NEXO_URL.replace(/\/+$/, '')}/rest/v1/rpc/${funcion}`, {
    method: 'POST',
    headers: { apikey: NEXO_ANON, Authorization: `Bearer ${NEXO_ANON}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_token: NEXO_TOKEN, ...params }),
    signal: AbortSignal.timeout(6000),
  });
  const datos = await res.json();
  if (!res.ok) throw new Error(datos.message);
  return datos;
}

const decir = (texto, seguir = false, atributos = {}) => ({
  version: '1.0',
  sessionAttributes: atributos,
  response: { outputSpeech: { type: 'PlainText', text: texto }, shouldEndSession: !seguir },
});

const plata = (n) => `${n < 0 ? 'menos ' : ''}${Math.round(Math.abs(n))} pesos`;

// Valor de un slot; con canonico, el de la lista (para "hoy" → "dia" o "mercado" → "Comida").
function slot(intent, nombre, canonico) {
  const s = intent.slots?.[nombre];
  const lista = canonico && s?.resolutions?.resolutionsPerAuthority?.[0]?.values?.[0]?.value;
  return lista ? lista.id || lista.name : s?.value;
}

const INTENTS = {
  async GastoIntent(i) {
    const r = await nexo('alexa_gasto', {
      p_monto: Number(slot(i, 'monto')), p_cuenta: slot(i, 'cuenta'), p_categoria: slot(i, 'categoria', true) || '',
    });
    return decir(`Listo, anoté ${plata(slot(i, 'monto'))} en ${r.categoria}, de ${r.cuenta}.`);
  },
  async MeDebeIntent(i) {
    await nexo('alexa_me_debe', { p_persona: slot(i, 'persona'), p_monto: Number(slot(i, 'monto')) });
    return decir(`Listo, ${slot(i, 'persona')} te debe ${plata(slot(i, 'monto'))}.`);
  },
  async PagoMensualIntent(i) {
    const r = await nexo('alexa_pago_mensual', {
      p_nombre: slot(i, 'nombre'), p_monto: Number(slot(i, 'monto')), p_dia: Number(slot(i, 'dia')), p_cuenta: slot(i, 'cuenta'),
    });
    return decir(`Listo, ${slot(i, 'nombre')} queda cada mes el día ${slot(i, 'dia')}, desde ${r.cuenta}.`);
  },
  async SaldoIntent(i) {
    const cuenta = slot(i, 'cuenta');
    if (cuenta) {
      const r = await nexo('alexa_saldo_cuenta', { p_cuenta: cuenta });
      return decir(`En ${r.cuenta} tienes ${plata(r.saldo)}.`);
    }
    const r = await nexo('alexa_resumen', {});
    return decir(`Tienes ${plata(r.tienes)}, debes ${plata(r.debes)} y llevas ahorrados ${plata(r.ahorrado)}.`);
  },
  async GastadoIntent(i) {
    const periodo = PERIODOS[slot(i, 'periodo', true)] ? slot(i, 'periodo', true) : 'mes';
    const r = await nexo('alexa_gastado', { p_periodo: periodo });
    const top = r.por_categoria.slice(0, 3).map((c) => `${c.categoria}, ${plata(c.total)}`).join('; ');
    return decir(`${PERIODOS[periodo]} has gastado ${plata(r.total)}.${top ? ` Lo más: ${top}.` : ''}`);
  },
  async FaltaIntent() {
    const l = (await nexo('alexa_falta_pagar', {})).filter((x) => x.falta > 0);
    if (!l.length) return decir('No tienes pagos pendientes.');
    const detalle = l.slice(0, 5).map((x) => `${x.nombre}, ${plata(x.falta)}`).join('; ');
    return decir(`Tienes ${l.length} pendientes: ${detalle}.`);
  },
  async DeudoresIntent(i) {
    const l = await nexo('alexa_prestamos', { p_persona: slot(i, 'persona') || '' });
    if (!l.length) return decir('No hay préstamos pendientes.');
    const detalle = l.slice(0, 5).map((x) => `${x.persona}, ${plata(x.pendiente)}`).join('; ');
    return decir(`Te deben ${plata(l.reduce((s, x) => s + Number(x.pendiente), 0))}: ${detalle}.`);
  },
  async PagaronIntent(i) {
    const monto = Number(slot(i, 'monto'));
    const r = await nexo('alexa_pagar_prestamo', {
      p_persona: slot(i, 'persona'), p_cuenta: slot(i, 'cuenta'), ...(monto ? { p_monto: monto } : {}),
    });
    const resto = r.pendiente > 0 ? ` Todavía te debe ${plata(r.pendiente)}.` : '';
    return decir(`Listo, anoté ${plata(r.pagado)} de ${r.persona} en ${r.cuenta}.${resto}`);
  },
  // Lee qué va a borrar y espera el "sí". Solo toca lo que se anotó con Alexa.
  async BorrarIntent() {
    const [t] = await nexo('alexa_buscar_transacciones', { p_solo_alexa: true, p_limite: 1 });
    if (!t) return decir('No hay nada anotado con Alexa para borrar.');
    return decir(`¿Borro ${plata(t.monto)} en ${t.categoria}, de ${t.cuenta}, del ${t.fecha}?`, true, { borrar: t.id });
  },
};

// Estos anotan plata: solo se ejecutan si el usuario dijo que sí.
const CONFIRMAR = ['GastoIntent', 'MeDebeIntent', 'PagoMensualIntent', 'PagaronIntent'];

exports.handler = async (event) => {
  const { request, session } = event;
  if (request.type === 'SessionEndedRequest') return { version: '1.0', response: {} };
  if (!process.env.NEXO_URL || !process.env.NEXO_ANON || !process.env.NEXO_TOKEN) {
    return decir('Falta configurar la skill. Revisa las variables de la función.');
  }
  if (request.type === 'LaunchRequest') return decir('Dime qué anotamos, o pregúntame por tus saldos.', true);

  const intent = request.intent;
  const borrar = session?.attributes?.borrar;
  try {
    if (intent.name === 'AMAZON.YesIntent' && borrar) {
      const r = await nexo('alexa_borrar_transaccion', { p_id: borrar });
      return decir(`Borrado: ${plata(r.monto)}.`);
    }
    if (intent.name === 'AMAZON.NoIntent' || intent.name === 'AMAZON.StopIntent' || intent.name === 'AMAZON.CancelIntent') {
      return decir('Vale.');
    }
    if (CONFIRMAR.includes(intent.name) && intent.confirmationStatus !== 'CONFIRMED') return decir('Vale, no lo anoté.');
    if (INTENTS[intent.name]) return await INTENTS[intent.name](intent);
    return decir('Puedes decir: anota un gasto, cuánto tengo, o cuánto he gastado este mes.', true);
  } catch (e) {
    console.error(intent.name, e.message);
    return decir(ERRORES[e.message] || 'No pude conectar con Nexo. Inténtalo de nuevo.');
  }
};
