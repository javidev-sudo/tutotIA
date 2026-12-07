/** Cliente HTTP para la API del backend (prefijo /api, vía proxy de Vite). */
export class ErrorApi extends Error {
  readonly status: number

  constructor(status: number, mensaje: string) {
    super(mensaje)
    this.status = status
  }
}

// ---------- Token de sesión (M1) ----------

const CLAVE_TOKEN = 'tutor-ia.token'

export function guardarToken(token: string | null) {
  try {
    if (token) localStorage.setItem(CLAVE_TOKEN, token)
    else localStorage.removeItem(CLAVE_TOKEN)
  } catch {
    // Navegación privada / almacenamiento bloqueado: la sesión dura solo esta pestaña.
  }
}

function leerToken(): string | null {
  try {
    return localStorage.getItem(CLAVE_TOKEN)
  } catch {
    return null
  }
}

// ---------- Peticiones ----------

type Params = Record<string, string | number | undefined>

async function solicitar<T>(
  metodo: string,
  ruta: string,
  opciones: { params?: Params; cuerpo?: unknown; comoBlob?: boolean } = {},
): Promise<T> {
  const query = new URLSearchParams()
  for (const [clave, valor] of Object.entries(opciones.params ?? {})) {
    if (valor !== undefined && valor !== '') query.set(clave, String(valor))
  }
  const url = `/api${ruta}${query.size ? `?${query}` : ''}`

  const headers: Record<string, string> = {}
  const token = leerToken()
  if (token) headers.Authorization = `Bearer ${token}`
  // Con FormData (archivos) el navegador pone el Content-Type multipart con su "boundary".
  const esFormulario = opciones.cuerpo instanceof FormData
  if (opciones.cuerpo !== undefined && !esFormulario) headers['Content-Type'] = 'application/json'

  let respuesta: Response
  try {
    respuesta = await fetch(url, {
      method: metodo,
      headers,
      body: esFormulario
        ? (opciones.cuerpo as FormData)
        : opciones.cuerpo !== undefined
          ? JSON.stringify(opciones.cuerpo)
          : undefined,
    })
  } catch {
    throw new ErrorApi(0, 'No se pudo conectar con el servidor. Revisa tu conexión a internet.')
  }

  if (!respuesta.ok) {
    const cuerpo = (await respuesta.json().catch(() => null)) as { message?: string | string[] } | null
    const mensaje = Array.isArray(cuerpo?.message) ? cuerpo.message.join('. ') : cuerpo?.message
    if (respuesta.status === 401) guardarToken(null)
    throw new ErrorApi(respuesta.status, mensaje ?? `Error ${respuesta.status}`)
  }
  if (respuesta.status === 204) return undefined as T
  if (opciones.comoBlob) return respuesta.blob() as Promise<T>

  const tipo = respuesta.headers.get('Content-Type') ?? ''
  return (tipo.includes('application/json') ? respuesta.json() : respuesta.text()) as Promise<T>
}

export const api = {
  get: <T>(ruta: string, params?: Params) => solicitar<T>('GET', ruta, { params }),
  post: <T>(ruta: string, cuerpo?: unknown) => solicitar<T>('POST', ruta, { cuerpo }),
  patch: <T>(ruta: string, cuerpo?: unknown) => solicitar<T>('PATCH', ruta, { cuerpo }),
  /** GET de un archivo protegido (ej. una foto) con el token de sesión. */
  blob: (ruta: string) => solicitar<Blob>('GET', ruta, { comoBlob: true }),
}

/** Hay un token guardado (no garantiza que siga vigente: eso lo confirma GET /auth/yo). */
export function tieneToken(): boolean {
  return leerToken() !== null
}
