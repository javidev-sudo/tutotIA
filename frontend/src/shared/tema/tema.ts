import { useSyncExternalStore } from 'react'

export type PreferenciaTema = 'claro' | 'oscuro' | 'automatico'
type TemaAplicado = 'claro' | 'oscuro'

/** Misma clave que usa el script de index.html (que aplica el tema antes de que cargue React). */
const CLAVE = 'tutor-ia.tema'
const consultaOscuro = '(prefers-color-scheme: dark)'
const oyentes = new Set<() => void>()

function leerPreferencia(): PreferenciaTema {
  try {
    const valor = localStorage.getItem(CLAVE)
    if (valor === 'claro' || valor === 'oscuro' || valor === 'automatico') return valor
  } catch {
    // Navegación privada o almacenamiento bloqueado: se usa el modo automático.
  }
  return 'automatico'
}

function resolver(preferencia: PreferenciaTema): TemaAplicado {
  if (preferencia !== 'automatico') return preferencia
  return window.matchMedia(consultaOscuro).matches ? 'oscuro' : 'claro'
}

function aplicar(preferencia: PreferenciaTema, conTransicion: boolean) {
  const raiz = document.documentElement
  if (conTransicion) {
    raiz.classList.add('cambiando-tema')
    window.setTimeout(() => raiz.classList.remove('cambiando-tema'), 260)
  }
  raiz.dataset.theme = resolver(preferencia)
}

let preferenciaActual = leerPreferencia()

// Al arrancar se vuelve a aplicar el tema guardado: así lo que se ve y lo que marca el selector
// siempre coinciden, aunque el script de index.html no haya corrido (HTML viejo en caché, etc.).
aplicar(preferenciaActual, false)

/** Relee la preferencia guardada y la aplica si cambió (otra pestaña, página restaurada, etc.). */
function sincronizar() {
  const guardada = leerPreferencia()
  const temaVisible = document.documentElement.dataset.theme
  if (guardada !== preferenciaActual || temaVisible !== resolver(guardada)) {
    preferenciaActual = guardada
    aplicar(guardada, true)
    oyentes.forEach((avisar) => avisar())
  }
}

// Si se cambia el tema en otra pestaña o ventana, esta se actualiza sola.
window.addEventListener('storage', (e) => {
  if (e.key === CLAVE || e.key === null) sincronizar()
})
// Al volver con "Atrás" el navegador puede restaurar la página de memoria: se revisa el tema.
window.addEventListener('pageshow', sincronizar)

// En modo automático, sigue los cambios del sistema operativo en vivo.
window.matchMedia(consultaOscuro).addEventListener('change', () => {
  if (preferenciaActual === 'automatico') {
    aplicar('automatico', true)
    oyentes.forEach((avisar) => avisar())
  }
})

export function cambiarTema(preferencia: PreferenciaTema) {
  preferenciaActual = preferencia
  try {
    localStorage.setItem(CLAVE, preferencia)
  } catch {
    // Sin almacenamiento: el cambio dura hasta cerrar la pestaña.
  }
  aplicar(preferencia, true)
  oyentes.forEach((avisar) => avisar())
}

/** Preferencia elegida y tema que se ve realmente. El cambio es inmediato, sin recargar. */
export function useTema() {
  const preferencia = useSyncExternalStore(
    (avisar) => {
      oyentes.add(avisar)
      return () => oyentes.delete(avisar)
    },
    () => preferenciaActual,
  )
  return { preferencia, aplicado: resolver(preferencia), cambiarTema }
}
