import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { reducirImagen } from '../../../shared/utils/imagen'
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
    <section className="tarjeta chat" aria-label="Chat con el tutor">
      <h2>Habla con el tutor</h2>
      <div className="chat-mensajes" aria-live="polite">
        {isPending && <p className="estado">Cargando conversación…</p>}
        {!isPending && !mensajes?.length && !pendiente && (
          <p className="estado">
            Cuéntale al tutor qué intentaste o mándale una 📷 foto de tu hoja: te dirá en qué paso revisar.
          </p>
        )}
        {mensajes?.map((m) => (
          <div key={m.id} className={`burbuja burbuja-${m.rol}`}>
            {m.tieneImagen && <FotoMensaje mensajeId={m.id} />}
            {m.contenido}
          </div>
        ))}
        {pendiente && (
          <>
            <div className="burbuja burbuja-estudiante">
              {pendiente.vistaPrevia && <img className="foto-mensaje" src={pendiente.vistaPrevia} alt="Tu procedimiento" />}
              {pendiente.texto}
            </div>
            <div className="burbuja burbuja-tutor escribiendo">
              {pendiente.vistaPrevia ? 'El tutor está revisando tu foto…' : 'El tutor está pensando…'}
            </div>
          </>
        )}
        <div ref={finRef} />
      </div>

      {enviar.error && <p className="estado-error">{enviar.error.message}</p>}
      {errorFoto && <p className="estado-error">{errorFoto}</p>}
      {foto && (
        <div className="foto-adjunta">
          <img src={foto.url} alt="Foto adjunta" />
          <button type="button" className="enlace" onClick={quitarFoto}>
            Quitar foto
          </button>
        </div>
      )}

      <form className="chat-entrada" onSubmit={alEnviar}>
        <input
          ref={archivoRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={alElegirFoto}
        />
        <button
          type="button"
          className="boton-foto"
          onClick={() => archivoRef.current?.click()}
          disabled={preparandoFoto || enviar.isPending}
          aria-label="Adjuntar foto de tu procedimiento"
          title="Adjuntar foto de tu procedimiento"
        >
          {preparandoFoto ? '…' : '📷'}
        </button>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={foto ? 'Agrega un comentario (opcional)…' : 'Escribe tu duda o tu razonamiento…'}
          maxLength={2000}
          aria-label="Mensaje para el tutor"
        />
        <button className="primario" disabled={(!texto.trim() && !foto) || enviar.isPending}>
          Enviar
        </button>
      </form>
    </section>
  )
}

function FotoMensaje({ mensajeId }: { mensajeId: number }) {
  const { data: url, isError } = useImagenMensaje(mensajeId)
  if (isError) return <p className="ayuda-campo">No se pudo cargar la foto.</p>
  if (!url) return <div className="foto-mensaje cargando" aria-label="Cargando foto" />
  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img className="foto-mensaje" src={url} alt="Foto de tu procedimiento" />
    </a>
  )
}
