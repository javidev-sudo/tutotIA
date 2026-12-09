import { Bot, Camera, LoaderCircle, MessageCircle, SendHorizontal, X } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { reducirImagen } from '../../../shared/utils/imagen'
import { EstadoVacio, TextoConCodigo } from '../../../shared/ui/componentes'
import { useChat, useEnviarMensaje, useImagenMensaje } from '../api'

interface Pendiente {
  texto: string
  vistaPrevia: string | null
}

/** CU16–CU17: conversación socrática con el tutor, con fotos del procedimiento escrito a mano. */
export function ChatTutor({ ejercicioId }: { ejercicioId: number }) {
  const { data: mensajes, isPending } = useChat(ejercicioId)
  const enviar = useEnviarMensaje()
  const [texto, setTexto] = useState('')
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null)
  const [errorFoto, setErrorFoto] = useState<string | null>(null)
  const [preparandoFoto, setPreparandoFoto] = useState(false)
  const [pendiente, setPendiente] = useState<Pendiente | null>(null)
  const finRef = useRef<HTMLDivElement>(null)
  const archivoRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    finRef.current?.scrollIntoView({ block: 'nearest' })
  }, [mensajes, pendiente])

  async function alElegirFoto(e: ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    setErrorFoto(null)
    setPreparandoFoto(true)
    try {
      const blob = await reducirImagen(archivo)
      if (foto) URL.revokeObjectURL(foto.url)
      setFoto({ blob, url: URL.createObjectURL(blob) })
    } catch (error) {
      setErrorFoto((error as Error).message)
    } finally {
      setPreparandoFoto(false)
    }
  }

  function quitarFoto() {
    if (foto) URL.revokeObjectURL(foto.url)
    setFoto(null)
  }

  function alEnviar(e: FormEvent) {
    e.preventDefault()
    const mensaje = texto.trim()
    if ((!mensaje && !foto) || enviar.isPending) return
    const fotoEnviada = foto
    setPendiente({ texto: mensaje || 'Te envío una foto de mi procedimiento.', vistaPrevia: fotoEnviada?.url ?? null })
    setTexto('')
    setFoto(null)
    enviar.mutate(
      { ejercicioId, mensaje, imagen: fotoEnviada?.blob },
      {
        onSettled: () => {
          setPendiente(null)
          if (fotoEnviada) URL.revokeObjectURL(fotoEnviada.url)
        },
        onError: () => {
          setTexto(mensaje)
          if (fotoEnviada) setFoto({ blob: fotoEnviada.blob, url: URL.createObjectURL(fotoEnviada.blob) })
        },
      },
    )
  }

  return (
    <section className="tarjeta chat" aria-labelledby="titulo-chat">
      <div className="chat__cabecera">
        <span className="avatar avatar--tutor avatar--lg" aria-hidden="true">
          <Bot size={22} />
        </span>
        <div>
          <h2 id="titulo-chat">Tutor IA</h2>
          <span className="chat__estado">Te guía sin darte la respuesta</span>
        </div>
      </div>

      <div className="chat__mensajes" aria-live="polite">
        {isPending && <p className="estado">Cargando conversación…</p>}
        {!isPending && !mensajes?.length && !pendiente && (
          <EstadoVacio icono={MessageCircle} titulo="¿En qué paso te trabaste?">
            <p className="texto-suave">
              Cuéntale qué intentaste o envía una foto de tu hoja: te dirá en qué paso revisar.
            </p>
          </EstadoVacio>
        )}
        {mensajes?.map((m) => (
          <Mensaje key={m.id} rol={m.rol}>
            {m.tieneImagen && <FotoMensaje mensajeId={m.id} />}
            {m.rol === 'tutor' ? <TextoConCodigo texto={m.contenido} /> : m.contenido}
          </Mensaje>
        ))}
        {pendiente && (
          <>
            <Mensaje rol="estudiante">
              {pendiente.vistaPrevia && <img className="foto-mensaje" src={pendiente.vistaPrevia} alt="Tu procedimiento" />}
              {pendiente.texto}
            </Mensaje>
            <Mensaje rol="tutor">
              <span className="escribiendo" role="status">
                <span />
                <span />
                <span />
                <span className="solo-lector">
                  {pendiente.vistaPrevia ? 'El tutor está revisando tu foto' : 'El tutor está pensando'}
                </span>
              </span>
            </Mensaje>
          </>
        )}
        <div ref={finRef} />
      </div>

      <form className="chat__entrada" onSubmit={alEnviar}>
        {enviar.error && <p className="estado-error">{enviar.error.message}</p>}
        {errorFoto && <p className="estado-error">{errorFoto}</p>}
        {foto && (
          <div className="foto-adjunta">
            <img src={foto.url} alt="Foto adjunta" />
            <span className="texto-suave">Foto lista para enviar</span>
            <button type="button" className="boton-icono" onClick={quitarFoto} aria-label="Quitar foto" title="Quitar foto">
              <X size={18} />
            </button>
          </div>
        )}
        <div className="chat__fila">
          <input ref={archivoRef} type="file" accept="image/*" capture="environment" hidden onChange={alElegirFoto} />
          <button
            type="button"
            className="boton-icono"
            onClick={() => archivoRef.current?.click()}
            disabled={preparandoFoto || enviar.isPending}
            aria-label="Adjuntar foto de tu procedimiento"
            title="Adjuntar foto de tu procedimiento"
          >
            {preparandoFoto ? <LoaderCircle size={20} className="girando" /> : <Camera size={20} />}
          </button>
          <input
            className="entrada"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={foto ? 'Agrega un comentario (opcional)…' : 'Escribe tu duda o tu razonamiento…'}
            maxLength={2000}
            aria-label="Mensaje para el tutor"
          />
          <button
            className="boton boton--principal chat__enviar"
            disabled={(!texto.trim() && !foto) || enviar.isPending}
            aria-label="Enviar mensaje"
            title="Enviar"
          >
            <SendHorizontal size={18} />
          </button>
        </div>
      </form>
    </section>
  )
}

function Mensaje({ rol, children }: { rol: 'estudiante' | 'tutor'; children: ReactNode }) {
  return (
    <div className={`mensaje mensaje--${rol}`}>
      {rol === 'tutor' && (
        <span className="avatar avatar--tutor" aria-hidden="true">
          <Bot size={16} />
        </span>
      )}
      <div className="burbuja">
        <span className="solo-lector">{rol === 'tutor' ? 'Tutor: ' : 'Tú: '}</span>
        {children}
      </div>
    </div>
  )
}

function FotoMensaje({ mensajeId }: { mensajeId: number }) {
  const { data: url, isError } = useImagenMensaje(mensajeId)
  if (isError) return <p className="texto-suave">No se pudo cargar la foto.</p>
  if (!url) return <div className="foto-mensaje cargando esqueleto" aria-label="Cargando foto" />
  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img className="foto-mensaje" src={url} alt="Foto de tu procedimiento" />
    </a>
  )
}
