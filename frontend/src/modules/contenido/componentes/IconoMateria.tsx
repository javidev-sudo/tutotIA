import { Atom, BookOpen, Brain, Calculator, CodeXml, type LucideIcon } from 'lucide-react'

const ICONOS: Record<string, LucideIcon> = {
  matematica: Calculator,
  fisica: Atom,
  programacion: CodeXml,
  logica: Brain,
}

/** Icono y color de cada materia (los colores salen de los tokens del tema). */
export function IconoMateria({ slug, tamano = 24 }: { slug: string; tamano?: number }) {
  const Icono = ICONOS[slug] ?? BookOpen
  return (
    <span className={`icono-materia icono-materia--${slug}`} aria-hidden="true">
      <Icono size={tamano} />
    </span>
  )
}
