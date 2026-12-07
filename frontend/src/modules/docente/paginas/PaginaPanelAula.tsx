import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Estado } from '../../../shared/ui/Estado'
import { useAulas } from '../../auth/api'
import { descargarCsvAula, useDificultadesAula, useResumenAula } from '../api'

const NIVEL_AYUDA: Record<1 | 2 | 3, string> = { 1: 'Pista', 2: 'Pregunta orientadora', 3: 'Explicación' }

const porcentaje = (parte: number, total: number) => (total ? `${Math.round((parte / total) * 100)}%` : '—')

/** CU23–CU25: desempeño del aula, dificultades y exportación. */
export function PaginaPanelAula() {
  const aulaId = Number(useParams().aulaId)
  const { data: aulas } = useAulas()
  const resumen = useResumenAula(aulaId)
  const dificultades = useDificultadesAula(aulaId)
  const [exportando, setExportando] = useState(false)
  const [errorExportar, setErrorExportar] = useState<string | null>(null)

  const aula = aulas?.find((a) => a.id === aulaId)

  async function exportar() {
    setExportando(true)
    setErrorExportar(null)
    try {
      await descargarCsvAula(aulaId)
    } catch (e) {
      setErrorExportar((e as Error).message)
    } finally {
      setExportando(false)
    }
  }

  return (
    <section className="panel">
      <Link to="/docente" className="volver">
        ← Mis aulas
      </Link>
      <div className="panel-cabecera">
        <div>
          <h1>{aula?.nombre ?? 'Aula'}</h1>
          {aula && (
            <p className="subtitulo">
              Código: <strong className="codigo-aula en-linea">{aula.codigo}</strong>
            </p>
          )}
        </div>
        <button onClick={exportar} disabled={exportando || !resumen.data?.length}>
          {exportando ? 'Exportando…' : 'Exportar CSV'}
        </button>
      </div>
      {errorExportar && <p className="estado-error">{errorExportar}</p>}

      {/* CU23 */}
      <section className="tarjeta">
        <h2>Desempeño por estudiante</h2>
        <Estado
          cargando={resumen.isPending}
          error={resumen.error}
          vacio={resumen.data?.length === 0}
        >
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th>Intentos</th>
                  <th>Aciertos</th>
                  <th>Resueltos</th>
                  <th>Ayudas</th>
                </tr>
              </thead>
              <tbody>
                {resumen.data?.map((f) => (
                  <tr key={f.estudianteId}>
                    <td>{f.nombre}</td>
                    <td>{f.intentos}</td>
                    <td>
                      {f.correctos} <span className="ayuda-campo">({porcentaje(f.correctos, f.intentos)})</span>
                    </td>
                    <td>{f.ejerciciosResueltos}</td>
                    <td>{f.ayudas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Estado>
      </section>

      {/* CU24 */}
      <Estado cargando={dificultades.isPending} error={dificultades.error}>
        <div className="rejilla">
          <section className="tarjeta">
            <h2>Temas con más fallos</h2>
            {dificultades.data?.porTema.length ? (
              <ul className="lista-datos">
                {dificultades.data.porTema.map((t) => (
                  <li key={t.tema}>
                    <span>{t.tema}</span>
                    <strong>
                      {t.fallos}/{t.intentos} fallos
                    </strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="estado">Aún no hay intentos.</p>
            )}
          </section>

          <section className="tarjeta">
            <h2>Errores frecuentes</h2>
            {dificultades.data?.porTipoError.length ? (
              <ul className="lista-datos">
                {dificultades.data.porTipoError.map((e) => (
                  <li key={e.tipoError}>
                    <span>{e.tipoError}</span>
                    <strong>{e.cantidad}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="estado">Sin errores clasificados todavía.</p>
            )}
          </section>

          <section className="tarjeta">
            <h2>Ayudas usadas</h2>
            {dificultades.data?.porNivelAyuda.length ? (
              <ul className="lista-datos">
                {dificultades.data.porNivelAyuda.map((a) => (
                  <li key={a.nivel}>
                    <span>{NIVEL_AYUDA[a.nivel]}</span>
                    <strong>{a.cantidad}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="estado">Nadie pidió ayuda todavía.</p>
            )}
          </section>
        </div>
      </Estado>
    </section>
  )
}
