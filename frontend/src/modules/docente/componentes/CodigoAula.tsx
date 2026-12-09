import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

/** Código del aula grande y fácil de dictar, con botón para copiarlo. */
export function CodigoAula({ codigo, enLinea = false }: { codigo: string; enLinea?: boolean }) {
  const [copiado, setCopiado] = useState(false)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 1500)
    } catch {
      // Portapapeles bloqueado: el código igual se ve en pantalla.
    }
  }

  return (
    <span className={`codigo-aula${enLinea ? ' codigo-aula--en-linea' : ''}`}>
      <span aria-label={`Código del aula: ${codigo.split('').join(' ')}`}>{codigo}</span>
      <button
        type="button"
        className="boton-icono"
        onClick={copiar}
        aria-label={copiado ? 'Código copiado' : 'Copiar código del aula'}
        title={copiado ? 'Copiado' : 'Copiar'}
      >
        {copiado ? <Check size={18} /> : <Copy size={18} />}
      </button>
    </span>
  )
}
