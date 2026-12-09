import { Check, CircleCheck, CircleX, Copy, Info, LoaderCircle, type LucideIcon } from 'lucide-react'
import { useId, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'

// ---------- Botón ----------

type VarianteBoton = 'principal' | 'secundario' | 'fantasma' | 'normal'

export function claseBoton(variante: VarianteBoton = 'normal', extra = '') {
  return ['boton', variante !== 'normal' && `boton--${variante}`, extra].filter(Boolean).join(' ')
}

export function Boton({
  variante = 'normal',
  icono: Icono,
  iconoFinal: IconoFinal,
  cargando = false,
  pequeno = false,
  bloque = false,
  children,
  className = '',
  disabled,
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: VarianteBoton
  icono?: LucideIcon
  iconoFinal?: LucideIcon
  cargando?: boolean
  pequeno?: boolean
  bloque?: boolean
}) {
  const extra = [pequeno && 'boton--sm', bloque && 'boton--bloque', className].filter(Boolean).join(' ')
  return (
    <button className={claseBoton(variante, extra)} disabled={disabled || cargando} aria-busy={cargando} {...resto}>
      {cargando ? <LoaderCircle size={18} className="girando" aria-hidden="true" /> : Icono && <Icono size={18} aria-hidden="true" />}
      {children}
      {IconoFinal && !cargando && <IconoFinal size={18} aria-hidden="true" />}
    </button>
  )
}

// ---------- Campo de formulario ----------

export function Campo({
  etiqueta,
  ayuda,
  error,
  multilinea = false,
  className = '',
  ...resto
}: InputHTMLAttributes<HTMLInputElement> & {
  etiqueta: string
  ayuda?: string
  error?: string | null
  multilinea?: boolean
}) {
  const id = useId()
  const idAyuda = ayuda ? `${id}-ayuda` : undefined
  const idError = error ? `${id}-error` : undefined
  const comunes = {
    id,
    className: `entrada ${className}`.trim(),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [idAyuda, idError].filter(Boolean).join(' ') || undefined,
  }
  return (
    <div className="campo">
      <label className="campo__etiqueta" htmlFor={id}>
        {etiqueta}
      </label>
      {multilinea ? (
        <textarea
          {...comunes}
          value={resto.value}
          onChange={resto.onChange as unknown as React.ChangeEventHandler<HTMLTextAreaElement>}
          placeholder={resto.placeholder}
          spellCheck={false}
          rows={8}
        />
      ) : (
        <input {...resto} {...comunes} />
      )}
      {ayuda && (
        <span className="campo__ayuda" id={idAyuda}>
          {ayuda}
        </span>
      )}
      {error && (
        <span className="campo__error" id={idError} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

// ---------- Avisos y estados ----------

const ICONO_AVISO: Record<'exito' | 'error' | 'info', LucideIcon> = {
  exito: CircleCheck,
  error: CircleX,
  info: Info,
}

export function Aviso({
  tipo,
  titulo,
  children,
}: {
  tipo: 'exito' | 'error' | 'info'
  titulo?: ReactNode
  children?: ReactNode
}) {
  const Icono = ICONO_AVISO[tipo]
  return (
    <div className={`aviso aviso--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <Icono size={20} aria-hidden="true" />
      <div className="aviso__cuerpo">
        {titulo && <strong>{titulo}</strong>}
        {children}
      </div>
    </div>
  )
}

export function EstadoVacio({ icono: Icono, titulo, children }: { icono: LucideIcon; titulo: string; children?: ReactNode }) {
  return (
    <div className="estado-vacio">
      <span className="estado-vacio__icono" aria-hidden="true">
        <Icono size={24} />
      </span>
      <strong>{titulo}</strong>
      {children}
    </div>
  )
}

export function Esqueleto({ alto = 16, ancho = '100%' }: { alto?: number; ancho?: number | string }) {
  return <div className="esqueleto" style={{ height: alto, width: ancho }} aria-hidden="true" />
}

export function BarraProgreso({ valor, total, etiqueta }: { valor: number; total: number; etiqueta: string }) {
  const porcentaje = total > 0 ? Math.min(100, Math.round((valor / total) * 100)) : 0
  return (
    <div className="progreso">
      <div className="progreso__datos">
        <span>{etiqueta}</span>
        <span>
          {valor}/{total}
        </span>
      </div>
      <div
        className="progreso__pista"
        role="progressbar"
        aria-label={etiqueta}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={valor}
      >
        <div className="progreso__relleno" style={{ width: `${porcentaje}%` }} />
      </div>
    </div>
  )
}

export function Avatar({ nombre, grande = false }: { nombre: string; grande?: boolean }) {
  const iniciales = nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
  return (
    <span className={`avatar avatar--usuario${grande ? ' avatar--lg' : ''}`} aria-hidden="true">
      {iniciales || '?'}
    </span>
  )
}

// ---------- Enunciado con bloques de código ----------

/** Separa el texto del enunciado y, si lo hay, el fragmento de código (va después de la primera línea en blanco). */
export function partirEnunciado(enunciado: string): { texto: string; codigo: string | null } {
  const [primero, ...resto] = enunciado.split('\n\n')
  const codigo = resto.join('\n\n')
  return /[;{}]|System\.out/.test(codigo) ? { texto: primero, codigo } : { texto: enunciado, codigo: null }
}

export function BloqueCodigo({ codigo, lenguaje = 'Java' }: { codigo: string; lenguaje?: string }) {
  const [copiado, setCopiado] = useState(false)
  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 1500)
    } catch {
      // El portapapeles puede estar bloqueado (por ejemplo, sin HTTPS en el celular).
    }
  }
  return (
    <figure className="bloque-codigo" style={{ margin: 0 }}>
      <figcaption className="bloque-codigo__barra">
        <span>{lenguaje}</span>
        <button type="button" className="boton-icono" onClick={copiar} aria-label={copiado ? 'Copiado' : 'Copiar código'}>
          {copiado ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </figcaption>
      <pre>
        <code>
          {codigo.split('\n').map((linea, i) => (
            <span className="linea" key={i}>
              {linea || ' '}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}

export function Enunciado({ texto }: { texto: string }) {
  const partes = partirEnunciado(texto)
  return (
    <div className="enunciado">
      <p className="enunciado__texto">{partes.texto}</p>
      {partes.codigo && <BloqueCodigo codigo={partes.codigo} />}
    </div>
  )
}

/** Texto del tutor: convierte los fragmentos entre comillas invertidas en código en línea. */
export function TextoConCodigo({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/(`[^`\n]+`)/g).map((parte, i) =>
        parte.length > 2 && parte.startsWith('`') && parte.endsWith('`') ? (
          <code key={i} className="codigo-en-linea">
            {parte.slice(1, -1)}
          </code>
        ) : (
          parte
        ),
      )}
    </>
  )
}

/** Primera línea del código de un enunciado (para distinguir ejercicios en las listas). */
export function primeraLineaCodigo(enunciado: string): string | null {
  const { codigo } = partirEnunciado(enunciado)
  return codigo?.split('\n').find((l) => l.trim()) ?? null
}
