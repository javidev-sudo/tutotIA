/**
 * Marca de TUTOR-IA con el logotipo oficial (robot). Imágenes en public/marca/:
 * - mascota.webp: cabeza del robot, para el menú y la cabecera móvil.
 * - logo-completo.webp: robot con el texto "TUTOR-IA", para la pantalla de ingreso (LogoCompleto).
 * El logo tiene su propio fondo claro, así que se muestra como insignia redondeada en ambos temas.
 */
export function Logo({
  conLema = true,
  pequeno = false,
  sobreClaro = false,
}: {
  conLema?: boolean
  pequeno?: boolean
  sobreClaro?: boolean
}) {
  return (
    <span className={`logo${pequeno ? ' logo--sm' : ''}${sobreClaro ? ' logo--sobre-claro' : ''}`}>
      <span className="logo__marca">
        <img src="/marca/mascota.webp" alt="" width={pequeno ? 34 : 40} height={pequeno ? 34 : 40} />
      </span>
      <span className="logo__texto">
        <span className="logo__nombre">TUTOR-IA</span>
        {conLema && <span className="logo__lema">Aprende paso a paso</span>}
      </span>
    </span>
  )
}

/** Logotipo completo (robot con el texto TUTOR-IA). */
export function LogoCompleto({ ancho = 220 }: { ancho?: number }) {
  return (
    <img
      className="logo-completo"
      src="/marca/logo-completo.webp"
      alt="TUTOR-IA"
      width={ancho}
      height={Math.round(ancho * (580 / 640))}
    />
  )
}
