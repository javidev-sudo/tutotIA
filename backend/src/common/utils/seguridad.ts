import { createHash, randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';

/** Hash de contraseña con scrypt y sal aleatoria. Formato: `sal:hash` (hex). */
export function hashearClave(clave: string): string {
  const sal = randomBytes(16).toString('hex');
  const hash = scryptSync(clave, sal, 64).toString('hex');
  return `${sal}:${hash}`;
}

export function verificarClave(clave: string, guardado: string): boolean {
  const [sal, hash] = guardado.split(':');
  if (!sal || !hash) return false;
  const calculado = scryptSync(clave, sal, 64);
  const esperado = Buffer.from(hash, 'hex');
  return esperado.length === calculado.length && timingSafeEqual(esperado, calculado);
}

/** Token de sesión opaco: se entrega al cliente y en la BD solo se guarda su SHA-256. */
export function generarToken(): string {
  return randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Código de aula corto y fácil de dictar (sin 0/O ni 1/I). */
export function generarCodigoAula(longitud = 6): string {
  const alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: longitud }, () => alfabeto[randomInt(alfabeto.length)]).join('');
}
