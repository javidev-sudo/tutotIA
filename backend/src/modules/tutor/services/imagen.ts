/** Archivo recibido por Multer (almacenamiento en memoria). */
export interface ArchivoSubido {
  buffer: Buffer;
  mimetype: string;
  size: number;
  originalname: string;
}

export type TipoImagen = 'image/jpeg' | 'image/png' | 'image/webp';

/** Tamaño máximo de una foto del procedimiento (el frontend ya la reduce antes de enviarla). */
export const TAMANO_MAXIMO_IMAGEN = 5 * 1024 * 1024;

/**
 * Detecta el tipo real de la imagen por sus primeros bytes ("firma"), sin confiar
 * en la extensión ni en el tipo que declara el navegador. Devuelve null si no es
 * JPEG, PNG o WebP.
 */
export function detectarTipoImagen(datos: Buffer): TipoImagen | null {
  if (datos.length < 12) return null;
  if (datos[0] === 0xff && datos[1] === 0xd8 && datos[2] === 0xff) return 'image/jpeg';
  if (datos.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'image/png';
  }
  if (datos.toString('ascii', 0, 4) === 'RIFF' && datos.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  return null;
}
