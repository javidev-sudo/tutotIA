/** Lado mayor máximo de la foto: suficiente para leer letra a mano y liviana para el celular. */
const LADO_MAXIMO = 1600

/**
 * Reduce la foto antes de enviarla (una foto de celular de 4–8 MB queda en ~300 KB)
 * y la convierte a JPEG. Respeta la orientación de la cámara.
 */
export async function reducirImagen(archivo: File): Promise<Blob> {
  let imagen: ImageBitmap
  try {
    imagen = await createImageBitmap(archivo, { imageOrientation: 'from-image' })
  } catch {
    throw new Error('No se pudo leer la foto. Prueba con una imagen JPG o PNG.')
  }

  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height))
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(imagen.width * escala)
  lienzo.height = Math.round(imagen.height * escala)
  const contexto = lienzo.getContext('2d')
  if (!contexto) throw new Error('Tu navegador no pudo procesar la foto.')
  contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
  imagen.close()

  return new Promise((resolver, rechazar) =>
    lienzo.toBlob(
      (blob) => (blob ? resolver(blob) : rechazar(new Error('No se pudo preparar la foto.'))),
      'image/jpeg',
      0.85,
    ),
  )
}
