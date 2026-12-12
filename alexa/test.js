// node alexa/test.js — prueba la skill con Supabase simulado.
const assert = require('assert');
const fs = require('fs');
const { handler } = require('./lambda/index.js');
const modelo = require('./interaction-model.json').interactionModel;

process.env.NEXO_URL = 'https://demo.supabase.co/';
process.env.NEXO_ANON = 'anon';
process.env.NEXO_TOKEN = 'clave';

const llamadas = [];
const respuestas = {
  alexa_gasto: { categoria: 'Comida', cuenta: 'Nequi' },
  alexa_gastado: { total: 60000, por_categoria: [{ categoria: 'Comida', total: 60000 }] },
  alexa_buscar_transacciones: [{ id: 'abc', monto: 20000, categoria: 'Comida', cuenta: 'Nequi', fecha: '2026-12-12' }],
  alexa_borrar_transaccion: { monto: 20000 },
};
global.fetch = async (url, o) => {
  const funcion = url.split('/rpc/')[1];
  llamadas.push([funcion, JSON.parse(o.body)]);
  if (funcion === 'alexa_resumen') return { ok: false, json: async () => ({ message: 'token_invalido' }) };
  return { ok: true, json: async () => respuestas[funcion] };
};

const pedir = async (name, slots = {}, extra = {}, atributos = {}) => {
  const r = await handler({
    session: { attributes: atributos },
    request: { type: 'IntentRequest', intent: { name, slots: Object.fromEntries(Object.entries(slots).map(([k, value]) => [k, { value }])), ...extra } },
  });
  return { texto: r.response.outputSpeech.text, atributos: r.sessionAttributes };
};

(async () => {
  const gasto = { monto: '20000', cuenta: 'nequi' };
  assert.match((await pedir('GastoIntent', gasto, { confirmationStatus: 'DENIED' })).texto, /no lo anoté/);
  assert.equal(llamadas.length, 0, 'sin confirmar no se anota');
  assert.match((await pedir('GastoIntent', gasto, { confirmationStatus: 'CONFIRMED' })).texto, /20000 pesos en Comida/);
  assert.deepEqual(llamadas[0], ['alexa_gasto', { p_token: 'clave', p_monto: 20000, p_cuenta: 'nequi', p_categoria: '' }]);
  assert.match((await pedir('GastadoIntent')).texto, /Este mes has gastado 60000/);
  assert.match((await pedir('SaldoIntent')).texto, /clave de Alexa no sirve/);
  const b = await pedir('BorrarIntent');
  assert.equal(llamadas.some(([f]) => f === 'alexa_borrar_transaccion'), false, 'pregunta antes de borrar');
  assert.match((await pedir('AMAZON.YesIntent', {}, {}, b.atributos)).texto, /Borrado/);

  // Cada intención propia del modelo tiene que estar atendida en la Lambda.
  const codigo = fs.readFileSync(__dirname + '/lambda/index.js', 'utf8');
  for (const { name } of modelo.languageModel.intents) {
    if (!name.startsWith('AMAZON.')) assert.ok(codigo.includes(`async ${name}(`), name);
  }
  console.log('skill de Nexo ok');
})();
