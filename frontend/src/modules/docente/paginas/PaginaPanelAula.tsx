import { ArrowLeft, CircleCheck, FileSpreadsheet, Lightbulb, Target, Info, Users, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Aviso, Boton, EstadoVacio } from '../../../shared/ui/componentes'
import { Estado } from '../../../shared/ui/Estado'
import { useAulas } from '../../auth/api'
import { descargarReporteExcel, useDificultadesAula, useResumenAula } from '../api'
import { CodigoAula } from '../componentes/CodigoAula'

const NIVEL_AYUDA: Record<1 | 2 | 3, string> = { 1: 'Pista', 2: 'Pregunta orientadora', 3: 'Explicación' }

const porcentaje = (parte: number, total: number) => (total ? Math.round((parte / total) * 100) : 0)

/** CU23–CU25: desempeño del aula, dificultades y exportación. */
export function PaginaPanelAula() {
  const aulaId = Number(useParams().aulaId)
  const { data: aulas } = useAulas()
  const resumen = useResumenAula(aulaId)
  const dificultades = useDificultadesAula(aulaId)
  const [exportando, setExportando] = useState(false)
  const [errorExportar, setErrorExportar] = useState<string | null>(null)

  const aula = aulas?.find((a) => a.id === aulaId)
  const filas = resumen.data ?? []
  const totalIntentos = filas.reduce((s, f) => s + f.intentos, 0)
  const totalCorrectos = filas.reduce((s, f) => s + f.correctos, 0)
  const totalAyudas = filas.reduce((s, f) => s + f.ayudas, 0)

  async function exportar() {
    setExportando(true)
    setErrorExportar(null)
    try {
      await descargarReporteExcel(aulaId, aula?.nombre ?? 'aula')
    } catch (e) {
      setErrorExportar((e as Error).message)
    } finally {
      setExportando(false)
    }
  }

  return (
    <div className="contenedor">
      <Link to="/docente" className="volver">
        <ArrowLeft size={16} aria-hidden="true" /> Mis aulas
      </Link>

      <header className="encabezado">
        <div className="encabezado__textos">
          <h1>{aula?.nombre ?? 'Aula'}</h1>
          {aula && (
            <div className="fila" style={{ gap: 8 }}>
              <span className="texto-suave">Código:</span>
              <CodigoAula codigo={aula.codigo} enLinea />
            </div>
          )}
        </div>
        <Boton icono={FileSpreadsheet} cargando={exportando} disabled={!aula} onClick={exportar} title="Descarga un reporte en Excel con resumen, estudiantes, temas, errores y detalle de intentos">
          Exportar Excel
        </Boton>
      </header>
      {errorExportar && <Aviso tipo="error">{errorExportar}</Aviso>}

      <div className="rejilla rejilla--estadisticas">
        <Estadistica icono={Users} etiqueta="Estudiantes activos" valor={filas.length} />
        <Estadistica icono={Target} etiqueta="Intentos" valor={totalIntentos} />
        <Estadistica icono={CircleCheck} etiqueta="Aciertos" valor={`${porcentaje(totalCorrectos, totalIntentos)} %`} />
        <Estadistica icono={Lightbulb} etiqueta="Ayudas pedidas" valor={totalAyudas} />
      </div>

      {/* CU23 */}
      <section className="tarjeta" aria-labelledby="titulo-desempeno">
        <h2 id="titulo-desempeno" className="tarjeta__titulo">
          Desempeño por estudiante
        </h2>
        <Estado cargando={resumen.isPending} error={resumen.error}>
          {filas.length === 0 ? (
            <EstadoVacio icono={Users} titulo="Aún no hay actividad">
              <p className="texto-suave">Cuando tus estudiantes respondan ejercicios, aparecerán aquí.</p>
            </EstadoVacio>
          ) : (
            <div className="tabla-contenedor">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Estudiante</th>
                    <th scope="col" className="numero">Intentos</th>
                    <th scope="col">Aciertos</th>
                    <th scope="col" className="numero">Resueltos</th>
                    <th scope="col" className="numero">Ayudas</th>
                  </tr>
                </thead>
                <tbody>
                  {filas.map((f) => {
                    const pct = porcentaje(f.correctos, f.intentos)
                    return (
                      <tr key={f.estudianteId}>
                        <th scope="row" style={{ textTransform: 'none', fontSize: 'var(--texto-sm)', color: 'var(--color-texto)', letterSpacing: 0 }}>
                          {f.nombre}
                        </th>
                        <td className="numero">{f.intentos}</td>
                        <td style={{ minWidth: 160 }}>
                          <div className="fila" style={{ gap: 8, flexWrap: 'nowrap' }}>
                            <div className="progreso__pista" style={{ flex: 1 }} aria-hidden="true">
                              <div className="progreso__relleno" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="texto-suave">
                              {f.correctos} ({pct} %)
                            </span>
                          </div>
                        </td>
                        <td className="numero">{f.ejerciciosResueltos}</td>
                        <td className="numero">{f.ayudas}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Estado>
      </section>

      {/* CU24 */}
      <Estado cargando={dificultades.isPending} error={dificultades.error}>
        <div className="rejilla">
          <section className="tarjeta" aria-labelledby="titulo-temas">
            <h2 id="titulo-temas" className="tarjeta__titulo">
              <Info size={18} aria-hidden="true" style={{ color: 'var(--color-error)' }} />
              Temas con más fallos
            </h2>
            {dificultades.data?.porTema.length ? (
              <ul className="lista-datos">
                {dificultades.data.porTema.map((t) => (
                  <li key={t.tema}>
                    <div className="lista-datos__fila">
                      <span>{t.tema}</span>
                      <strong>
                        {t.fallos}/{t.intentos}
                      </strong>
                    </div>
                    <div className="progreso__pista" aria-hidden="true">
                      <div
                        className="progreso__relleno"
                        style={{ width: `${porcentaje(t.fallos, t.intentos)}%`, background: 'var(--color-error)' }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="texto-suave">Aún no hay intentos.</p>
            )}
          </section>

          <ListaConteo
            titulo="Errores frecuentes"
            vacio="Sin errores clasificados todavía."
            filas={dificultades.data?.porTipoError.map((e) => ({ clave: e.tipoError, cantidad: e.cantidad })) ?? []}
          />
          <ListaConteo
            titulo="Ayudas usadas"
            vacio="Nadie pidió ayuda todavía."
            filas={dificultades.data?.porNivelAyuda.map((a) => ({ clave: NIVEL_AYUDA[a.nivel], cantidad: a.cantidad })) ?? []}
          />
        </div>
      </Estado>
    </div>
  )
}

function Estadistica({ icono: Icono, etiqueta, valor }: { icono: LucideIcon; etiqueta: string; valor: number | string }) {
  return (
    <div className="tarjeta tarjeta--compacta estadistica">
      <span className="estadistica__etiqueta">
        <Icono size={16} aria-hidden="true" /> {etiqueta}
      </span>
      <span className="estadistica__valor">{valor}</span>
    </div>
  )
}

function ListaConteo({ titulo, vacio, filas }: { titulo: string; vacio: string; filas: { clave: string; cantidad: number }[] }) {
  const maximo = Math.max(1, ...filas.map((f) => f.cantidad))
  return (
    <section className="tarjeta">
      <h2 className="tarjeta__titulo">{titulo}</h2>
      {filas.length ? (
        <ul className="lista-datos">
          {filas.map((f) => (
            <li key={f.clave}>
              <div className="lista-datos__fila">
                <span>{f.clave}</span>
                <strong>{f.cantidad}</strong>
              </div>
              <div className="progreso__pista" aria-hidden="true">
                <div
                  className="progreso__relleno"
                  style={{ width: `${(f.cantidad / maximo) * 100}%`, background: 'var(--color-identidad)' }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="texto-suave">{vacio}</p>
      )}
    </section>
  )
}
