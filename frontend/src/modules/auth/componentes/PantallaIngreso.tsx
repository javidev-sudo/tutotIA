import { Camera, Lightbulb, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { SelectorTema } from '../../../shared/tema/SelectorTema'
import { LogoCompleto } from '../../../shared/ui/Logo'

/** Pantalla dividida: marca a la izquierda (escritorio) y formulario a la derecha. */
export function PantallaIngreso({ titulo, subtitulo, children }: { titulo: string; subtitulo: string; children: ReactNode }) {
  return (
    <div className="pantalla-ingreso">
      <section className="ingreso-marca" aria-hidden="true">
        <LogoCompleto ancho={190} />
        <div className="ingreso-marca__texto">
          <h1>Aprende razonando, no copiando.</h1>
          <p>Un tutor con inteligencia artificial que te guía paso a paso, sin darte la respuesta de inmediato.</p>
        </div>
        <ul className="ingreso-beneficios">
          <li>
            <span className="ingreso-beneficios__icono">
              <Lightbulb size={18} />
            </span>
            Pistas y preguntas que te llevan a la solución
          </li>
          <li>
            <span className="ingreso-beneficios__icono">
              <Sparkles size={18} />
            </span>
            Ejercicios creados para tu nivel
          </li>
          <li>
            <span className="ingreso-beneficios__icono">
              <Camera size={18} />
            </span>
            Envía una foto de tu hoja y te dice dónde revisar
          </li>
        </ul>
      </section>

      <main className="ingreso-formulario">
        <div className="ingreso-formulario__tema">
          <SelectorTema soloIconos />
        </div>
        <div className="ingreso-formulario__caja">
          <div className="ingreso-formulario__logo">
            <LogoCompleto ancho={150} />
          </div>
          <div className="encabezado__textos">
            <h1>{titulo}</h1>
            <p className="encabezado__sub">{subtitulo}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}
