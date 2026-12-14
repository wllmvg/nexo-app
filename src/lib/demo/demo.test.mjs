// node src/lib/demo/demo.test.mjs
import assert from 'node:assert';
import { registerHooks } from 'node:module';

// Los .ts se importan sin extensión; Node la necesita.
registerHooks({ resolve: (s, c, next) => next(s.startsWith('./') && !/\.\w+$/.test(s) ? s + '.ts' : s, c) });
const { demoDb, apply } = await import('./db.ts');
const { seed } = await import('./seed.ts');

const log = [];
const load = () => { const db = seed(); log.forEach((w) => apply(db, w)); return db; };
const s = demoDb(load, (w) => { log.push(w); return null; });
const banco = async () => (await s.from('accounts').select('*').eq('name', 'Banco').single()).data;

const antes = await banco();
const envelope = load().envelopes[0];
const { data: tx } = await s.from('transactions').insert({ account_id: antes.id, profile_id: antes.profile_id, type: 'gasto', category: 'Comida', amount: -1000, date: '2026-01-01', envelope_id: envelope.id }).select().single();
assert.equal((await banco()).balance, antes.balance - 1000, 'el saldo sigue al movimiento');
assert.equal(load().envelopes[0].balance, envelope.balance - 1000);
await s.from('transactions').update({ amount: -3000 }).eq('id', tx.id);
assert.equal((await banco()).balance, antes.balance - 3000);
await s.from('transactions').delete().eq('id', tx.id);
assert.equal((await banco()).balance, antes.balance);
await s.from('accounts').delete().eq('id', antes.id);
assert.ok(load().transactions.every((t) => t.account_id !== antes.id), 'borrado en cascada');
assert.equal((await s.from('accounts').select('*').eq('id', 'no').maybeSingle()).data, null);
assert.ok((await s.auth.updateUser({})).error);
const { data: loan } = await s.from('loans').insert({ borrower: 'X', amount: 1 }).select().single();
assert.match(loan.date_lent, /^\d{4}-\d\d-\d\d$/, 'los defaults de fecha existen');
console.log('demo ok');
