import { useMutation } from '@tanstack/react-query'
import { Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Boton } from '../../../shared/ui/componentes'
import { crearEjercicioPersonalizado } from '../api'

/** CU21–CU22: pide un ejercicio creado para el estudiante y lo abre. */
export function BotonEjercicioNuevo({ materia, texto }: { materia: string; texto: string }) {
  const navegar = useNavigate()
  const crear = useMutation({
    mutationFn: () => crearEjercicioPersonalizado(materia),
    onSuccess: ({ ejercicio, refuerzo }) => {
      if (ejercicio) navegar(`/practica/${ejercicio.id}`, { state: { refuerzo } })
    },
  })

  return (
    <div className="pila" style={{ gap: 6 }}>
      <Boton variante="principal" icono={Sparkles} cargando={crear.isPending} onClick={() => crear.mutate()}>
        {crear.isPending ? 'Creando tu ejercicio…' : texto}
      </Boton>
      {crear.isSuccess && !crear.data.ejercicio && (
        <p className="estado">No pude crear uno nuevo y ya resolviste todos los del banco. Intenta en un momento.</p>
      )}
      {crear.error && <p className="estado-error">{crear.error.message}</p>}
    </div>
  )
}
