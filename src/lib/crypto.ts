import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

const ALGO = 'aes-256-gcm';

function key(): Buffer {
    const b64 = process.env.TOKEN_ENCRYPTION_KEY;
    if (!b64) throw new Error('Falta configurar TOKEN_ENCRYPTION_KEY — ver .env.local.example.');
    const buf = Buffer.from(b64, 'base64');
    if (buf.length !== 32) throw new Error('TOKEN_ENCRYPTION_KEY debe ser una clave de 32 bytes en base64.');
    return buf;
}

// Cifra tokens (refresh_token de Google, etc.) antes de guardarlos en
// Postgres — RLS evita que otro usuario los lea vía la app, pero no protege
// contra un dump/leak de la base directa. iv + authTag + ciphertext, cada uno
// en base64 y unidos con ":" para caber en la misma columna text existente.
export function encryptToken(plain: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv(ALGO, key(), iv);
    const ciphertext = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return [iv, authTag, ciphertext].map((b) => b.toString('base64')).join(':');
}

export function decryptToken(encrypted: string): string {
    const parts = encrypted.split(':');
    if (parts.length !== 3) throw new Error('Formato de token cifrado inválido.');
    const [ivB64, tagB64, dataB64] = parts as [string, string, string];
    const decipher = createDecipheriv(ALGO, key(), Buffer.from(ivB64, 'base64'));
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
    return Buffer.concat([decipher.update(Buffer.from(dataB64, 'base64')), decipher.final()]).toString('utf8');
}
