// La demo guarda lo que el visitante hace en una cookie suya, nunca en la base.
import { cookies } from 'next/headers';
import { deflateRawSync, inflateRawSync } from 'zlib';
import { demoDb, apply, type Write } from './db';
import { seed } from './seed';
import { DEMO_COOKIE, DEMO_OPS_COOKIE } from './cookies';

const MAX = 3500; // caracteres: una cookie aguanta unos 4 KB

function leer(): Write[] {
  try {
    const raw = cookies().get(DEMO_OPS_COOKIE)?.value;
    if (!raw) return [];
    return JSON.parse(inflateRawSync(Buffer.from(raw, 'base64url'), { maxOutputLength: 200_000 }).toString());
  } catch {
    return [];
  }
}

export const isDemo = () => cookies().get(DEMO_COOKIE)?.value === '1';

export function demoClient() {
  return demoDb(
    () => {
      const db = seed();
      for (const w of leer()) apply(db, w);
      return db;
    },
    (w) => {
      // shortcut: caben unas decenas de cambios; si hiciera falta más, pasar a localStorage o un store.
      const next = deflateRawSync(JSON.stringify([...leer(), w])).toString('base64url');
      if (next.length > MAX) return 'La demo llegó a su límite de cambios. Reiníciala para seguir probando.';
      cookies().set(DEMO_OPS_COOKIE, next, { path: '/', httpOnly: true, sameSite: 'lax' });
      return null;
    },
  );
}
